import type { SanityClient } from '@sanity/client';
import type { SanityFetch } from './adapter.js';
import { stegaFilter } from './stega.js';

export interface ClientFetchOptions {
  /** A client configured with the project, dataset, and API version. */
  client: SanityClient;
  /**
   * A token with read access, used only for preview requests. Published
   * content in a public dataset needs no token.
   */
  previewToken?: string;
  /**
   * Where the Studio is, such as `/studio`. When set, preview reads carry
   * stega encoding on visible text (see `STEGA_TEXT_FIELDS`), so the
   * Presentation tool can link each string to the field it came from.
   */
  studioUrl?: string;
}

/**
 * A `SanityFetch` over `@sanity/client`. Published reads go through the CDN;
 * preview reads skip it and use the `drafts` perspective, which overlays
 * drafts on published documents.
 */
export function createClientFetch({
  client,
  previewToken,
  studioUrl,
}: ClientFetchOptions): SanityFetch {
  return async ({ query, params, preview }) => {
    if (preview) {
      if (!previewToken) {
        throw new Error('Preview needs a Sanity read token (SANITY_API_READ_TOKEN).');
      }
      return client.fetch(query, params, {
        perspective: 'drafts',
        useCdn: false,
        token: previewToken,
        stega: studioUrl ? { enabled: true, studioUrl, filter: stegaFilter } : false,
      });
    }
    return client.fetch(query, params, { perspective: 'published', stega: false });
  };
}
