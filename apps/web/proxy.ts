import { type NextRequest, NextResponse } from 'next/server';
import { createAdapter } from '@/lib/adapter';
import { findRedirect, memoizeWithTtl } from '@/lib/redirects';
import { resourceQueryRewrite } from '@/lib/resource-query-route';

/*
 * CMS redirects, answered with a real 307 or 308 before any rendering, so
 * old URLs redirect for every client: browsers without JavaScript, link
 * checkers, and crawlers. Each server instance reads redirects from the CMS
 * at most once a minute, so a newly published redirect applies within a minute.
 *
 * Requests with resource list filters are rewritten to app/resource-query;
 * see lib/resource-query-route.ts.
 */

const REDIRECTS_TTL_MS = 60_000;
const adapter = createAdapter({ cacheTags: false });
const loadRedirects = memoizeWithTtl(() => adapter.getRedirects(), REDIRECTS_TTL_MS);

export async function proxy(request: NextRequest) {
  const match = findRedirect(await loadRedirects(), request.nextUrl.pathname);
  if (match) {
    return NextResponse.redirect(
      new URL(match.destination, request.url),
      match.permanent ? 308 : 307,
    );
  }
  const rewrite = resourceQueryRewrite(request.nextUrl.pathname, request.nextUrl.searchParams);
  if (rewrite) return NextResponse.rewrite(new URL(rewrite, request.url));
  return NextResponse.next();
}

export const config = {
  // Skip Next.js internals, API routes, the Studio, sample assets, and files with an extension.
  matcher: ['/((?!_next/|api/|studio|fixtures/|.*\\..*).*)'],
};
