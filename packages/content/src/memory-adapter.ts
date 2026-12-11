import type { ContentAdapter } from './adapter.js';
import type { Page, Redirect, Resource, ResourceQuery, SiteSettings } from './schemas/site.js';
import {
  parsePage,
  parseRedirects,
  parseResourceResults,
  parseResources,
  parseSiteSettings,
} from './validate.js';

export interface MemoryContent {
  pages: Page[];
  /** Draft versions returned instead of `pages` when `preview` is on, matched by slug. */
  drafts?: Page[];
  resources: Resource[];
  siteSettings: SiteSettings;
  redirects: Redirect[];
}

const SOURCE = 'memory';

function matchesSearch(resource: Resource, search: string): boolean {
  const needle = search.toLocaleLowerCase();
  return [resource.title, resource.summary].some((field) =>
    field.toLocaleLowerCase().includes(needle),
  );
}

export function filterResources(resources: Resource[], query: ResourceQuery): Resource[] {
  return resources
    .filter((resource) => !query.type || resource.type.slug === query.type)
    .filter((resource) => !query.topic || resource.topics.some((t) => t.slug === query.topic))
    .filter((resource) => !query.search || matchesSearch(resource, query.search))
    .toSorted(
      (a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title),
    );
}

/**
 * A `ContentAdapter` over in-memory data. It backs Storybook and tests now,
 * and serves as the reference implementation for the CMS adapters: same
 * contract, same validation, no network.
 *
 * Content is validated once up front, and every method returns a copy so
 * callers can't mutate the store.
 */
export function createMemoryAdapter(content: MemoryContent): ContentAdapter {
  const options = { source: SOURCE };
  const pages = content.pages.map((page) => parsePage(page, options));
  const drafts = (content.drafts ?? []).map((page) => parsePage(page, options));
  const resources = parseResources(content.resources, options);
  const siteSettings = parseSiteSettings(content.siteSettings, options);
  const redirects = parseRedirects(content.redirects, options);

  return {
    async getPage(slug, { preview }) {
      const draft = preview ? drafts.find((page) => page.slug === slug) : undefined;
      const page = draft ?? pages.find((candidate) => candidate.slug === slug);
      return page ? structuredClone(page) : null;
    },

    async getAllPageSlugs() {
      return pages.map((page) => page.slug);
    },

    async getResources(query) {
      const matches = filterResources(resources, query);
      const start = (query.page - 1) * query.pageSize;
      return parseResourceResults(
        {
          items: structuredClone(matches.slice(start, start + query.pageSize)),
          total: matches.length,
        },
        options,
      );
    },

    async getSiteSettings() {
      return structuredClone(siteSettings);
    },

    async getRedirects() {
      return structuredClone(redirects);
    },
  };
}
