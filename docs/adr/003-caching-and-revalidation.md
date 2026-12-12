# 003. Cache CMS reads until a publish expires them

- Status: accepted
- Date: 2026-12-10

## Context

Marketing content changes when an editor publishes, not on a schedule. Time-based revalidation either serves stale pages for minutes after a publish or refetches unchanged content all day. The site should serve static HTML, and an edit should appear on the next request after it is published.

## Decision

- **Cache every CMS read for as long as possible.** Each read in `apps/web/lib/content.ts` is a `'use cache'` function with `cacheLife('max')`. The Sanity adapter tags each read `sanity` plus `sanity:<kind>` (`page`, `resource`, `settings`, `redirect`), and the app passes those tags to `cacheTag`. Pages built from those reads, including prerendered pages, carry the same tags.
- **Expire on publish.** A Sanity webhook on create, update, and delete POSTs to `/api/revalidate`. The route checks the `sanity-webhook-signature` header with `@sanity/webhook`, rejects requests signed more than five minutes ago, and calls `revalidateTag('sanity', { expire: 0 })`, so the next request renders fresh content rather than one stale response first. WordPress works the same way: the `acme-blocks` plugin signs a request to `/api/revalidate/wordpress` with an HMAC of a timestamp and the body, and the route expires the `wordpress` tag.
- **Expire everything, not one document's pages.** A page's slug appears in other pages' links and in the menus; a resource appears in every list that matches it; site settings appear on every page. Working out the affected pages per document is error-prone, and a marketing site is small enough to re-render after each publish. The `sanity:<kind>` tags are there if a larger site needs finer expiry.
- **Redirects and the page list refresh within a minute.** `proxy.ts` can't use the data cache, so it memoizes the redirect list and the published page paths for 60 seconds per server instance.
- **The page route has no fallback shell.** `app/[[...slug]]` sets `instant = false`. Every published page is prerendered from `generateStaticParams`, and the proxy sends unknown paths to the 404 page, so a static shell for unknown slugs serves no one. With one, expiring a tag made Next.js rebuild that shell, which reads `params`, and the next request failed with a 500.
- **Drafts are never cached.** Draft reads skip the Sanity CDN and the data cache, so an editor previewing a change always sees the latest draft.

## Consequences

- Published pages are static between publishes, and a publish shows on the next request.
- A burst of publishes re-renders each page once per publish that precedes a visit. Pages render from cached-on-demand reads, so the cost is small.
- The webhook needs `SANITY_REVALIDATE_SECRET` on the server and the same secret in Sanity's webhook settings. Without the secret the route refuses every request and logs why.
- A new redirect or a new page can take up to a minute to apply on each server instance.
