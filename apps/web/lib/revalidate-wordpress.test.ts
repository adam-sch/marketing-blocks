import { createHmac } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { MAX_WEBHOOK_AGE_MS } from './revalidate';
import {
  handleWordPressRevalidate,
  hmacHex,
  SIGNATURE_HEADER,
  safeEqual,
  TIMESTAMP_HEADER,
} from './revalidate-wordpress';

const SECRET = 'test-secret';
const NOW = Date.UTC(2026, 11, 10, 12);
const BODY = JSON.stringify({ type: 'page', id: 46 });

/** Signs the way the plugin does: hash_hmac('sha256', "$timestamp.$body", $secret). */
function signedRequest(body = BODY, { secret = SECRET, timestamp = NOW } = {}) {
  const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
  return new Request('http://localhost/api/revalidate/wordpress', {
    method: 'POST',
    body,
    headers: { [TIMESTAMP_HEADER]: String(timestamp), [SIGNATURE_HEADER]: signature },
  });
}

function run(request: Request, { secret }: { secret: string | undefined } = { secret: SECRET }) {
  const revalidate = vi.fn();
  const response = handleWordPressRevalidate(request, {
    secret,
    revalidate,
    tag: 'wordpress',
    now: () => NOW,
  });
  return { revalidate, response };
}

describe('hmacHex', () => {
  it('matches Node and PHP hex HMAC-SHA256', async () => {
    expect(await hmacHex('key', 'message')).toBe(
      createHmac('sha256', 'key').update('message').digest('hex'),
    );
  });
});

describe('safeEqual', () => {
  it('compares strings', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('abc', 'abcd')).toBe(false);
    expect(safeEqual('', 'a')).toBe(false);
  });
});

describe('handleWordPressRevalidate', () => {
  it('expires the WordPress tag for a correctly signed request', async () => {
    const { revalidate, response } = run(signedRequest());
    const res = await response;
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ revalidated: ['wordpress'], type: 'page' });
    expect(revalidate).toHaveBeenCalledExactlyOnceWith('wordpress');
  });

  it('refuses everything when no secret is configured', async () => {
    const error = vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    const { revalidate, response } = run(signedRequest(), { secret: undefined });
    expect((await response).status).toBe(500);
    expect(revalidate).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledOnce();
  });

  it.each([
    ['no signature', () => new Request('http://localhost', { method: 'POST', body: BODY })],
    ['the wrong secret', () => signedRequest(BODY, { secret: 'other' })],
    ['a stale timestamp', () => signedRequest(BODY, { timestamp: NOW - MAX_WEBHOOK_AGE_MS - 1 })],
    ['a tampered body', () => new Request(signedRequest(), { body: BODY.replace('46', '47') })],
  ])('answers 401 to %s', async (_, makeRequest) => {
    const { revalidate, response } = run(makeRequest());
    expect((await response).status).toBe(401);
    expect(revalidate).not.toHaveBeenCalled();
  });

  it('answers 400 to a signed body that is not JSON', async () => {
    const { revalidate, response } = run(signedRequest('not json'));
    expect((await response).status).toBe(400);
    expect(revalidate).not.toHaveBeenCalled();
  });
});
