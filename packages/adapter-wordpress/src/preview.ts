import { WORDPRESS_CACHE_TAG, type WordPressFetch } from './adapter.js';
import { uriToSlug } from './mappers/page.js';
import { pagePathQuery } from './queries.js';

interface PagePathQueryResult {
  page: { uri: string | null; isFrontPage: boolean | null } | null;
}

/**
 * The site path for a WordPress page id, such as `/pricing`, for redirecting
 * into a preview. Returns `null` when there is no such page, and for a page
 * that has never been published: it has no URI yet, only `?page_id=`.
 */
export async function getPagePath(fetch: WordPressFetch, id: number): Promise<string | null> {
  const { page } = await fetch<PagePathQueryResult>({
    query: pagePathQuery,
    variables: { id: String(id) },
    preview: true,
    tags: [WORDPRESS_CACHE_TAG, `${WORDPRESS_CACHE_TAG}:page`],
  });
  if (!page) return null;
  if (page.isFrontPage) return '/';
  if (!page.uri?.startsWith('/') || page.uri.includes('?')) return null;
  return `/${uriToSlug(page.uri)}`;
}
