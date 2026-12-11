import {
  type ContentAdapter,
  type InvalidBlock,
  parsePage,
  parseRedirects,
  parseResourceResults,
  parseSiteSettings,
  type ResourceQuery,
} from '@marketing-blocks/content';
import { mapPage, mapPageSlugs, slugToUri } from './mappers/page.js';
import { mapResourceResults } from './mappers/resources.js';
import { mapRedirects, mapSiteSettings } from './mappers/site.js';
import {
  pageQuery,
  pageUrisQuery,
  redirectsQuery,
  resourcesQuery,
  siteSettingsQuery,
} from './queries.js';
import type {
  PageQueryResult,
  PageUrisQueryResult,
  RedirectsQueryResult,
  ResourcesQueryResult,
  SiteSettingsQueryResult,
} from './types.js';

/** Cache tag on every WordPress request. Revalidating it refreshes all WordPress content. */
export const WORDPRESS_CACHE_TAG = 'wordpress';

export interface WordPressFetchRequest {
  query: string;
  variables: Record<string, unknown>;
  /** Read the latest unpublished changes instead of published content. */
  preview: boolean;
  /** Cache tags for the response: `wordpress`, plus one naming the kind of query, such as `wordpress:page`. */
  tags: string[];
}

/**
 * Runs a GraphQL query and returns its `data`. `createGraphqlFetch` posts to
 * a WPGraphQL endpoint, and a Next.js app can wrap that again to add caching.
 */
export type WordPressFetch = <Result>(request: WordPressFetchRequest) => Promise<Result>;

export interface WordPressAdapterOptions {
  fetch: WordPressFetch;
  /**
   * `true` (the default) throws when a block fails validation. `false` drops
   * the block and reports it through `onInvalidBlock`, so one broken section
   * doesn't take a production page down.
   */
  strict?: boolean;
  onInvalidBlock?: (invalid: InvalidBlock) => void;
}

const SOURCE = 'wordpress';

function tags(kind: string): string[] {
  return [WORDPRESS_CACHE_TAG, `${WORDPRESS_CACHE_TAG}:${kind}`];
}

/** A `ContentAdapter` that reads from WordPress through WPGraphQL and the acme-blocks plugin. */
export function createWordPressAdapter(options: WordPressAdapterOptions): ContentAdapter {
  const { fetch, strict = true, onInvalidBlock } = options;
  const validate = { source: SOURCE };

  return {
    async getPage(slug, { preview }) {
      const result = await fetch<PageQueryResult>({
        query: pageQuery,
        variables: { uri: slugToUri(slug), asPreview: preview },
        preview,
        tags: tags('page'),
      });
      const page = mapPage(result, slug);
      return page ? parsePage(page, { ...validate, strict, onInvalidBlock }) : null;
    },

    async getAllPageSlugs() {
      const result = await fetch<PageUrisQueryResult>({
        query: pageUrisQuery,
        variables: {},
        preview: false,
        tags: tags('page'),
      });
      return mapPageSlugs(result);
    },

    async getResources(query: ResourceQuery) {
      const result = await fetch<ResourcesQueryResult>({
        query: resourcesQuery,
        variables: {
          type: query.type ?? null,
          topic: query.topic ?? null,
          search: query.search ?? null,
          page: query.page,
          pageSize: query.pageSize,
        },
        preview: false,
        tags: tags('resource'),
      });
      return parseResourceResults(mapResourceResults(result), validate);
    },

    async getSiteSettings() {
      const result = await fetch<SiteSettingsQueryResult>({
        query: siteSettingsQuery,
        variables: {},
        preview: false,
        tags: tags('settings'),
      });
      return parseSiteSettings(mapSiteSettings(result), validate);
    },

    async getRedirects() {
      const result = await fetch<RedirectsQueryResult>({
        query: redirectsQuery,
        variables: {},
        preview: false,
        tags: tags('redirect'),
      });
      return parseRedirects(mapRedirects(result), validate);
    },
  };
}
