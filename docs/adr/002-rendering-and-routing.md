# 002. Prerender every page, and keep filtered views blocking

- Status: accepted
- Date: 2026-12-10

## Context

`apps/web` uses Next.js 16 with Cache Components. A route prerenders a static shell, and anything that reads the request (`searchParams`, `cookies()`, `headers()`) must sit in a `<Suspense>` boundary that streams in after the shell.

Two parts of a marketing site read the request:

- **Resource lists** keep their filters, search, and page number in the query string, so the list can work as a plain GET form without JavaScript.
- **Redirects and unknown pages** decide the response status.

Streaming conflicts with both:

- A streamed boundary arrives as `<div hidden>` plus an inline script that swaps it into place. Without JavaScript the reader sees the fallback forever, so a filtered resource list never shows its results. Crawlers that don't run scripts see the same.
- Once the shell has started streaming, the status code is already sent. `notFound()` and `redirect()` inside a streamed render answer `200`: the 404 page gets a `noindex` tag, and the redirect happens in the browser.

## Decision

- **Pages prerender in full.** `app/[[...slug]]` never reads `searchParams`. A page with a resource list prerenders with the list's first, unfiltered page, so it is static HTML like any other page.
- **Filtered views render blocking.** `proxy.ts` rewrites a request whose query string carries resource list params (`type`, `topic`, `q`, `page`) to `app/resource-query/<params>/<page path>`. That route sets `export const instant = false`, so Next.js renders the whole response before sending it and the results are in the HTML. The browser's URL keeps its query string; other params, such as `utm_source`, are dropped from the route so they don't split the cache. The params are base64url-encoded in the path, because Next.js doesn't consistently decode percent-escapes in route params.
- **Redirects run in the proxy.** `proxy.ts` loads the CMS redirects (memoized for a minute per server instance) and answers a match with a real `308` or `307` before any rendering. The page route keeps a fallback check for a redirect published within that minute.
- **Unknown pages keep the streamed 404.** Next.js sends crawlers in its bot list a blocking render, so they get a real `404`. Browsers get `200` with the 404 page and `noindex`, which search engines treat as a soft 404.

## Consequences

- Every page, including the resource center's default view, is served from the static cache. Only filtered views render on request, and their data reads are cached with `'use cache'`, so each is a cache lookup plus a render.
- The no-JavaScript promise holds for filtered views, and the e2e tests check both the HTML response and the no-JavaScript flow.
- A page at the path `/resource-query` would be shadowed by the rewrite target. The CMS should not use that slug.
- Filtered views share the unfiltered page's canonical URL, so search engines index one URL per page.
- If a later Next.js release can stream the boundary's content into the initial HTML for no-JavaScript clients, the rewrite can go.
