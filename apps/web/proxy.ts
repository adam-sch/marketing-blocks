import { type NextRequest, NextResponse } from 'next/server';
import { createAdapter } from '@/lib/adapter';
import { pathForSlug } from '@/lib/page-segments';
import { findRedirect, memoizeWithTtl, normalizePath } from '@/lib/redirects';
import { resourceQueryRewrite } from '@/lib/resource-query-route';

/*
 * CMS redirects, answered with a real 307 or 308 before any rendering, so
 * old URLs redirect for every client: browsers without JavaScript, link
 * checkers, and crawlers. Each server instance reads redirects from the CMS
 * at most once a minute, so a newly published redirect applies within a minute.
 *
 * Paths that aren't a published page are rewritten to the static 404 page,
 * which Next.js serves with a real 404 status. A 404 from inside a page
 * render would answer 200, because the response has started streaming by
 * then. The page list is memoized the same way as redirects. In draft mode
 * the check is skipped, so unpublished pages can be previewed.
 *
 * Requests with resource list filters are rewritten to app/resource-query;
 * see lib/resource-query-route.ts.
 */

const CMS_LISTS_TTL_MS = 60_000;
/** Set by Next.js while draft mode is on. Draft-only pages aren't in the published page list. */
const DRAFT_MODE_COOKIE = '__prerender_bypass';
const adapter = createAdapter({ cacheTags: false });
const loadRedirects = memoizeWithTtl(() => adapter.getRedirects(), CMS_LISTS_TTL_MS);
const loadPagePaths = memoizeWithTtl(
  async () => new Set((await adapter.getAllPageSlugs()).map(pathForSlug)),
  CMS_LISTS_TTL_MS,
);

export async function proxy(request: NextRequest) {
  const match = findRedirect(await loadRedirects(), request.nextUrl.pathname);
  if (match) {
    return NextResponse.redirect(
      new URL(match.destination, request.url),
      match.permanent ? 308 : 307,
    );
  }
  const { pathname } = request.nextUrl;
  const isDraft = request.cookies.has(DRAFT_MODE_COOKIE);
  if (!isDraft && !(await loadPagePaths()).has(normalizePath(pathname))) {
    return NextResponse.rewrite(new URL('/_not-found', request.url));
  }
  const rewrite = resourceQueryRewrite(pathname, request.nextUrl.searchParams);
  if (rewrite) return NextResponse.rewrite(new URL(rewrite, request.url));
  return NextResponse.next();
}

export const config = {
  // Skip Next.js internals, API routes, the Studio, sample assets, and files with an extension.
  matcher: ['/((?!_next/|api/|studio|fixtures/|.*\\..*).*)'],
};
