import {
  createGraphqlFetch,
  createWordPressAdapter,
  type WordPressFetch,
} from '@marketing-blocks/adapter-wordpress';
import type { ContentAdapter } from '@marketing-blocks/content';
import { cacheTag } from 'next/cache';

/**
 * A `WordPressFetch` for the endpoint in `WORDPRESS_GRAPHQL_URL`. Preview
 * requests sign in with `WORDPRESS_PREVIEW_USER` and an Application Password
 * in `WORDPRESS_PREVIEW_PASSWORD`, and are never cached.
 */
export function wordpressFetch(): WordPressFetch {
  const endpoint = process.env.WORDPRESS_GRAPHQL_URL;
  if (!endpoint) {
    throw new Error('CMS=wordpress needs WORDPRESS_GRAPHQL_URL. See .env.example.');
  }
  const username = process.env.WORDPRESS_PREVIEW_USER;
  const password = process.env.WORDPRESS_PREVIEW_PASSWORD;
  return createGraphqlFetch({
    endpoint,
    previewAuth: username && password ? { username, password } : undefined,
    init: ({ preview }) => (preview ? { cache: 'no-store' } : {}),
  });
}

/**
 * The WordPress adapter, wired for Next.js caching: published reads tag the
 * surrounding `'use cache'` entry with the request's tags, so revalidating
 * the `wordpress` tag refreshes every page built from WordPress content.
 */
export function createWordPressContentAdapter({ cacheTags = true } = {}): ContentAdapter {
  const fetch = wordpressFetch();
  return createWordPressAdapter({
    fetch: (request) => {
      if (cacheTags && !request.preview) cacheTag(...request.tags);
      return fetch(request);
    },
    // In production a broken block is dropped and logged instead of failing the page.
    strict: process.env.NODE_ENV !== 'production',
    onInvalidBlock: ({ error }) => console.error(error.message),
  });
}
