import type { Page } from '@marketing-blocks/content';
import type { PageQueryResult, PageUrisQueryResult, WpTerm } from '../types.js';
import { mapBlocks, type TermLookup } from './blocks.js';
import { type Draft, mapSeo, mapTerm, opt } from './common.js';
import { buildBlockTree } from './tree.js';

/** The WordPress URI for a normalized page slug: `''` → `/`, `a/b` → `/a/b/`. */
export function slugToUri(slug: string): string {
  return slug === '' ? '/' : `/${slug}/`;
}

/** The normalized page slug for a WordPress URI: `/` → `''`, `/a/b/` → `a/b`. */
export function uriToSlug(uri: string): string {
  return uri.replace(/^\/+|\/+$/g, '');
}

function termMap(nodes: readonly WpTerm[] | undefined) {
  return new Map(
    (nodes ?? []).flatMap((term) => {
      const mapped = mapTerm(term);
      return term.slug && mapped ? [[term.slug, mapped] as const] : [];
    }),
  );
}

/**
 * Maps a page query result. Returns `null` when there is no page, and when
 * `slug` asks for the front page by its own WordPress slug (such as `home`):
 * the front page lives at `''` only, like the other adapters.
 */
export function mapPage(result: PageQueryResult, slug: string): Draft<Page> | null {
  const { route, page } = result;
  if (!route || !page) return null;
  const isHome = route.isFrontPage === true || route.uri === '/';
  if (isHome !== (slug === '')) return null;
  const terms: TermLookup = {
    types: termMap(result.acmeResourceTypes?.nodes),
    topics: termMap(result.acmeTopics?.nodes),
  };
  return {
    id: String(route.databaseId),
    slug: isHome ? '' : uriToSlug(route.uri ?? ''),
    title: opt(page.rawTitle),
    seo: mapSeo(route.acmeSeo),
    blocks: mapBlocks(buildBlockTree(page.editorBlocks), terms),
  };
}

export function mapPageSlugs(result: PageUrisQueryResult): string[] {
  return (result.pages?.nodes ?? []).flatMap((page) => {
    if (page.isFrontPage) return [''];
    return page.uri ? [uriToSlug(page.uri)] : [];
  });
}
