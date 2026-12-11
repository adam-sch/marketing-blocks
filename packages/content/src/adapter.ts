import type {
  Page,
  Redirect,
  ResourceQuery,
  ResourceResults,
  SiteSettings,
} from './schemas/site.js';

export interface GetPageOptions {
  /** Return draft content where the CMS has it. */
  preview: boolean;
  locale?: string;
}

/**
 * The only thing the site knows about a CMS. Each CMS gets one small
 * implementation that fetches its own data and maps it to the normalized
 * types, validating the result before it returns.
 *
 * Components never see CMS data, so swapping Sanity for WordPress (or adding
 * a new CMS) means writing an adapter, not touching blocks.
 */
export interface ContentAdapter {
  /** Returns `null` when no page has this slug. The home page's slug is `''`. */
  getPage(slug: string, opts: GetPageOptions): Promise<Page | null>;
  getAllPageSlugs(): Promise<string[]>;
  getResources(query: ResourceQuery): Promise<ResourceResults>;
  /** Navigation, footer, and default SEO. */
  getSiteSettings(): Promise<SiteSettings>;
  getRedirects(): Promise<Redirect[]>;
}
