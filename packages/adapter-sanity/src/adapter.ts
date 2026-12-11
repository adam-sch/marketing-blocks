import {
  type ContentAdapter,
  type InvalidBlock,
  parsePage,
  parseRedirects,
  parseResourceResults,
  parseSiteSettings,
  type ResourceQuery,
} from '@marketing-blocks/content';
import { mapPage, mapPageSlugs } from './mappers/page.js';
import { mapResourceResults } from './mappers/resources.js';
import { mapRedirects, mapSiteSettings } from './mappers/site.js';
import {
  pageQuery,
  pageSlugsQuery,
  redirectsQuery,
  resourcesQuery,
  siteSettingsQuery,
} from './queries.js';
import type {
  PageQueryResult,
  PageSlugsQueryResult,
  RedirectsQueryResult,
  ResourcesQueryResult,
  SiteSettingsQueryResult,
} from './sanity.types.js';

/** Cache tag on every Sanity request. Revalidating it refreshes all Sanity content. */
export const SANITY_CACHE_TAG = 'sanity';

export interface SanityFetchRequest {
  query: string;
  params: Record<string, unknown>;
  /** Read drafts instead of published content. */
  preview: boolean;
  /** Cache tags for the response: `sanity`, plus one naming the kind of query, such as `sanity:page`. */
  tags: string[];
}

/**
 * Runs a GROQ query. The adapter doesn't care how: `createClientFetch` wraps
 * `@sanity/client`, and a Next.js app can wrap that again to add caching.
 */
export type SanityFetch = <Result>(request: SanityFetchRequest) => Promise<Result>;

export interface SanityAdapterOptions {
  fetch: SanityFetch;
  /**
   * `true` (the default) throws when a block fails validation. `false` drops
   * the block and reports it through `onInvalidBlock`, so one broken section
   * doesn't take a production page down.
   */
  strict?: boolean;
  onInvalidBlock?: (invalid: InvalidBlock) => void;
}

const SOURCE = 'sanity';

function tags(kind: string): string[] {
  return [SANITY_CACHE_TAG, `${SANITY_CACHE_TAG}:${kind}`];
}

/**
 * Turns free-text search into GROQ `match` patterns. Each word must match
 * the title or summary, and a trailing `*` matches word prefixes, so `obs`
 * finds "observability".
 */
export function searchPatterns(search: string | undefined): string[] | null {
  const words = search?.match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.length > 0 ? words.map((word) => `${word}*`) : null;
}

/** A `ContentAdapter` that reads from Sanity. */
export function createSanityAdapter(options: SanityAdapterOptions): ContentAdapter {
  const { fetch, strict = true, onInvalidBlock } = options;
  const validate = { source: SOURCE };

  return {
    async getPage(slug, { preview }) {
      const result = await fetch<PageQueryResult>({
        query: pageQuery,
        params: { slug },
        preview,
        tags: tags('page'),
      });
      const page = mapPage(result);
      return page ? parsePage(page, { ...validate, strict, onInvalidBlock }) : null;
    },

    async getAllPageSlugs() {
      const result = await fetch<PageSlugsQueryResult>({
        query: pageSlugsQuery,
        params: {},
        preview: false,
        tags: tags('page'),
      });
      return mapPageSlugs(result);
    },

    async getResources(query: ResourceQuery) {
      const start = (query.page - 1) * query.pageSize;
      const result = await fetch<ResourcesQueryResult>({
        query: resourcesQuery,
        params: {
          type: query.type ?? null,
          topic: query.topic ?? null,
          search: searchPatterns(query.search),
          start,
          end: start + query.pageSize,
        },
        preview: false,
        tags: tags('resource'),
      });
      return parseResourceResults(mapResourceResults(result), validate);
    },

    async getSiteSettings() {
      const result = await fetch<SiteSettingsQueryResult>({
        query: siteSettingsQuery,
        params: {},
        preview: false,
        tags: tags('settings'),
      });
      return parseSiteSettings(mapSiteSettings(result), validate);
    },

    async getRedirects() {
      const result = await fetch<RedirectsQueryResult>({
        query: redirectsQuery,
        params: {},
        preview: false,
        tags: tags('redirect'),
      });
      return parseRedirects(mapRedirects(result), validate);
    },
  };
}
