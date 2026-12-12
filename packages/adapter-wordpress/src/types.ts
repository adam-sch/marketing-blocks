/*
 * The shapes the queries in queries.ts return. Written by hand: WPGraphQL
 * types every attribute as nullable, and object or array attributes arrive
 * as JSON strings.
 */

export interface WpMediaItem {
  sourceUrl: string | null;
  altText: string | null;
  mediaDetails: { width: number | null; height: number | null } | null;
}

export interface WpSeo {
  title: string | null;
  description: string | null;
  canonicalUrl: string | null;
  noIndex: boolean | null;
  ogImage: WpMediaItem | null;
}

export interface WpTerm {
  slug: string | null;
  name: string | null;
}

/** A block from `editorBlocks(flat: true)`. Attribute values are scalars or JSON strings. */
export interface WpEditorBlock {
  __typename?: string;
  name: string | null;
  clientId: string | null;
  parentClientId: string | null;
  attributes?: Record<string, string | number | boolean | null> | null;
  mediaDetails?: { width: number | null; height: number | null } | null;
}

/** The published page: its address and SEO fields. */
export interface WpPageRoute {
  databaseId: number;
  uri: string | null;
  isFrontPage: boolean | null;
  acmeSeo: WpSeo | null;
}

/** The page's content: the published version, or the latest changes in preview. */
export interface WpPageContent {
  rawTitle: string | null;
  editorBlocks: WpEditorBlock[] | null;
}

export interface PageQueryResult {
  route: WpPageRoute | null;
  page: WpPageContent | null;
  acmeResourceTypes: { nodes: WpTerm[] } | null;
  acmeTopics: { nodes: WpTerm[] } | null;
}

export interface PageUrisQueryResult {
  pages: { nodes: { uri: string | null; isFrontPage: boolean | null }[] } | null;
}

export interface WpMenuItem {
  id: string;
  parentId: string | null;
  order: number | null;
  label: string | null;
  url: string | null;
  description: string | null;
}

export interface SiteSettingsQueryResult {
  generalSettings: { url: string | null } | null;
  acmeSiteSettings: {
    siteName: string | null;
    frontendUrl: string | null;
    legal: string | null;
    defaultSeo: WpSeo | null;
  } | null;
  primary: { nodes: WpMenuItem[] } | null;
  cta: { nodes: WpMenuItem[] } | null;
  footer: { nodes: WpMenuItem[] } | null;
}

export interface RedirectsQueryResult {
  acmeRedirects:
    | { source: string | null; destination: string | null; permanent: boolean | null }[]
    | null;
}

export interface WpResource {
  databaseId: number;
  slug: string | null;
  rawTitle: string | null;
  rawExcerpt: string | null;
  date: string | null;
  orderedTypes: WpTerm[] | null;
  orderedTopics: WpTerm[] | null;
  featuredImage: { node: WpMediaItem | null } | null;
  resourceDetails: { url: string | null; gated: boolean | null } | null;
}

export interface ResourcesQueryResult {
  acmeResourceSearch: { total: number; items: (WpResource | null)[] | null } | null;
}
