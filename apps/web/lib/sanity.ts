import { createClientFetch, createSanityAdapter } from '@marketing-blocks/adapter-sanity';
import type { ContentAdapter } from '@marketing-blocks/content';
import { createClient } from '@sanity/client';
import { cacheTag } from 'next/cache';

/** API version for every Sanity query, matching the Studio's. */
export const SANITY_API_VERSION = '2026-12-01';

/** Where the Studio is embedded in this app. */
export const STUDIO_PATH = '/studio';

export function sanityConfig() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  if (!projectId) {
    throw new Error('CMS=sanity needs NEXT_PUBLIC_SANITY_PROJECT_ID. See .env.example.');
  }
  return {
    projectId,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
    apiVersion: SANITY_API_VERSION,
  };
}

/**
 * The Sanity adapter, wired for Next.js caching: published reads tag the
 * surrounding `'use cache'` entry with the request's tags, so revalidating
 * the `sanity` tag refreshes every page built from Sanity content.
 */
export function createSanityContentAdapter({ cacheTags = true } = {}): ContentAdapter {
  const client = createClient({ ...sanityConfig(), useCdn: true });
  const fetch = createClientFetch({
    client,
    previewToken: process.env.SANITY_API_READ_TOKEN,
    // Draft reads mark visible text so the Presentation tool can link it to its field.
    studioUrl: STUDIO_PATH,
  });

  return createSanityAdapter({
    fetch: (request) => {
      if (cacheTags && !request.preview) cacheTag(...request.tags);
      return fetch(request);
    },
    // In production a broken block is dropped and logged instead of failing the page.
    strict: process.env.NODE_ENV !== 'production',
    onInvalidBlock: ({ error }) => console.error(error.message),
  });
}
