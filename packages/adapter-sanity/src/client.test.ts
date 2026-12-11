import type { SanityClient } from '@sanity/client';
import { describe, expect, it, vi } from 'vitest';
import { createClientFetch } from './client.js';
import { fieldName, stegaFilter } from './stega.js';

function fakeClient() {
  const fetch = vi.fn(async () => ({}));
  return { client: { fetch } as unknown as SanityClient, fetch };
}

const request = { query: '*', params: {}, tags: ['sanity'] };

describe('createClientFetch', () => {
  it('reads published content without stega', async () => {
    const { client, fetch } = fakeClient();
    await createClientFetch({ client, studioUrl: '/studio' })({ ...request, preview: false });
    expect(fetch).toHaveBeenCalledWith('*', {}, { perspective: 'published', stega: false });
  });

  it('reads drafts with the token, without the CDN', async () => {
    const { client, fetch } = fakeClient();
    await createClientFetch({ client, previewToken: 't' })({ ...request, preview: true });
    expect(fetch).toHaveBeenCalledWith(
      '*',
      {},
      { perspective: 'drafts', useCdn: false, token: 't', stega: false },
    );
  });

  it('encodes preview text for the Studio when given its URL', async () => {
    const { client, fetch } = fakeClient();
    await createClientFetch({ client, previewToken: 't', studioUrl: '/studio' })({
      ...request,
      preview: true,
    });
    expect(fetch).toHaveBeenCalledWith(
      '*',
      {},
      expect.objectContaining({
        stega: { enabled: true, studioUrl: '/studio', filter: stegaFilter },
      }),
    );
  });

  it('refuses preview without a token', async () => {
    const { client } = fakeClient();
    await expect(createClientFetch({ client })({ ...request, preview: true })).rejects.toThrow(
      /read token/,
    );
  });
});

describe('stegaFilter', () => {
  const encodes = (...sourcePath: (string | number | { _key: string })[]) =>
    stegaFilter({
      sourcePath,
      sourceDocument: { _id: 'page.home', _type: 'page' },
      resultPath: [],
      value: 'x',
      filterDefault: () => true,
    } as unknown as Parameters<typeof stegaFilter>[0]);

  it('encodes visible text fields', () => {
    expect(encodes('blocks', { _key: 'a' }, 'heading')).toBe(true);
    expect(encodes('blocks', { _key: 'a' }, 'tiers', 0, 'features', 2)).toBe(true);
    expect(encodes('body', { _key: 'b' }, 'children', { _key: 'c' }, 'text')).toBe(true);
  });

  it('leaves enums, formats, and non-visible values alone', () => {
    for (const field of ['variant', 'kind', 'href', 'currency', 'alt', 'value', 'current']) {
      expect(encodes('blocks', 0, field), field).toBe(false);
    }
  });

  it('finds the field behind array indexes and keys', () => {
    expect(fieldName(['features', 2])).toBe('features');
    expect(fieldName([0])).toBeUndefined();
  });
});
