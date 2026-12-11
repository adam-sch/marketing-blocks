import { describe, expect, it, vi } from 'vitest';
import { createGraphqlFetch, WordPressRequestError } from './client.js';

const request = {
  query: 'query X { a }',
  variables: { b: 1 },
  preview: false,
  tags: ['wordpress'],
};

function respond(body: unknown, status = 200) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status }));
}

describe('createGraphqlFetch', () => {
  it('posts the query and returns its data', async () => {
    const fetch = respond({ data: { a: 1 } });
    const graphql = createGraphqlFetch({
      endpoint: 'https://cms.example.com/graphql',
      fetch,
      init: ({ tags }) => ({ cache: tags.length > 0 ? 'force-cache' : 'no-store' }),
    });
    expect(await graphql(request)).toEqual({ a: 1 });
    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://cms.example.com/graphql');
    expect(init).toMatchObject({ method: 'POST', cache: 'force-cache' });
    expect(JSON.parse(String(init.body))).toEqual({ query: request.query, variables: { b: 1 } });
    expect(new Headers(init.headers).has('authorization')).toBe(false);
  });

  it('signs preview requests with the Application Password', async () => {
    const fetch = respond({ data: {} });
    const graphql = createGraphqlFetch({
      endpoint: 'https://cms.example.com/graphql',
      fetch,
      previewAuth: { username: 'editor', password: 'abcd efgh' },
    });
    await graphql({ ...request, preview: true });
    const [, init] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(new Headers(init.headers).get('authorization')).toBe(
      `Basic ${btoa('editor:abcd efgh')}`,
    );
  });

  it('refuses preview without credentials', async () => {
    const graphql = createGraphqlFetch({
      endpoint: 'https://cms.example.com/graphql',
      fetch: respond({}),
    });
    await expect(graphql({ ...request, preview: true })).rejects.toThrow(/Application Password/);
  });

  it('throws on GraphQL errors and HTTP errors', async () => {
    const errors = createGraphqlFetch({
      endpoint: 'https://cms.example.com/graphql',
      fetch: respond({ errors: [{ message: 'Bad field' }] }),
    });
    await expect(errors(request)).rejects.toThrow('Bad field');

    const http = createGraphqlFetch({
      endpoint: 'https://cms.example.com/graphql',
      fetch: vi.fn(async () => new Response('<html>', { status: 502 })),
    });
    await expect(http(request)).rejects.toBeInstanceOf(WordPressRequestError);
  });
});
