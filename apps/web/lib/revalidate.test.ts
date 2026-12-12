import { encodeSignatureHeader, SIGNATURE_HEADER_NAME } from '@sanity/webhook';
import { describe, expect, it, vi } from 'vitest';
import { handleRevalidate, MAX_WEBHOOK_AGE_MS } from './revalidate';

const SECRET = 'test-secret';
const NOW = Date.UTC(2026, 11, 10, 12);
const BODY = JSON.stringify({ _type: 'page', _id: 'page.pricing' });

async function signedRequest(body = BODY, { secret = SECRET, timestamp = NOW } = {}) {
  return new Request('http://localhost/api/revalidate', {
    method: 'POST',
    body,
    headers: { [SIGNATURE_HEADER_NAME]: await encodeSignatureHeader(body, timestamp, secret) },
  });
}

function run(request: Request, { secret }: { secret: string | undefined } = { secret: SECRET }) {
  const revalidate = vi.fn();
  const response = handleRevalidate(request, { secret, revalidate, tag: 'sanity', now: () => NOW });
  return { revalidate, response };
}

describe('handleRevalidate', () => {
  it('expires the Sanity tag for a correctly signed webhook', async () => {
    const { revalidate, response } = run(await signedRequest());
    const res = await response;
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ revalidated: ['sanity'], type: 'page' });
    expect(revalidate).toHaveBeenCalledExactlyOnceWith('sanity');
  });

  it('refuses everything when no secret is configured', async () => {
    const error = vi.spyOn(console, 'error').mockImplementationOnce(() => {});
    const { revalidate, response } = run(await signedRequest(), { secret: undefined });
    expect((await response).status).toBe(500);
    expect(revalidate).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledOnce();
  });

  it.each([
    ['no signature', async () => new Request('http://localhost', { method: 'POST', body: BODY })],
    ['the wrong secret', () => signedRequest(BODY, { secret: 'other' })],
    ['a stale timestamp', () => signedRequest(BODY, { timestamp: NOW - MAX_WEBHOOK_AGE_MS - 1 })],
    [
      'a tampered body',
      async () => {
        const signed = await signedRequest();
        return new Request(signed, { body: BODY.replace('pricing', 'home') });
      },
    ],
    [
      'a malformed header',
      async () =>
        new Request('http://localhost', {
          method: 'POST',
          body: BODY,
          headers: { [SIGNATURE_HEADER_NAME]: 'nonsense' },
        }),
    ],
  ])('rejects a request with %s', async (_, makeRequest) => {
    const { revalidate, response } = run(await makeRequest());
    expect((await response).status).toBe(401);
    expect(revalidate).not.toHaveBeenCalled();
  });

  it('rejects a signed body that is not JSON', async () => {
    const { revalidate, response } = run(await signedRequest('not json'));
    expect((await response).status).toBe(400);
    expect(revalidate).not.toHaveBeenCalled();
  });
});
