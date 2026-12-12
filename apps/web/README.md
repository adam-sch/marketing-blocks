# @marketing-blocks/web

A Next.js 16 site that renders marketing pages from a CMS through the normalized content model. It runs on the Acme Cloud sample content by default, so it works without any CMS account.

```bash
pnpm install
pnpm --filter @marketing-blocks/web dev   # http://localhost:3000
```

`dev` builds the workspace packages first, because the app reads their `dist/` output. After changing a package, rebuild it (`pnpm --filter <package> build`) or restart `dev`.

## Choosing a CMS

Copy `.env.example` to `.env.local` and set `CMS`:

| `CMS`              | Reads from                                                            |
| ------------------ | --------------------------------------------------------------------- |
| `memory` (default) | The Acme Cloud sample content in `@marketing-blocks/content`          |
| `sanity`           | The Sanity project in `NEXT_PUBLIC_SANITY_PROJECT_ID` and its dataset |

To fill a Sanity dataset with the same sample content, run `pnpm --filter @marketing-blocks/sanity-studio seed` (see [`cms/sanity`](../../cms/sanity)).

## How a request is served

- **Pages** prerender at build time from `generateStaticParams`. Every CMS read goes through a `'use cache'` function in `lib/content.ts` with `cacheLife('max')`, tagged so a CMS webhook can expire it.
- **Resource lists** prerender their first page. `proxy.ts` rewrites a filtered request (`/resources?topic=security`) to `app/resource-query`, which renders before responding, so results are in the HTML without JavaScript.
- **Redirects** from the CMS are answered in `proxy.ts` with a real `308` or `307`, and **unknown paths** get the static 404 page with a real `404`.
- **Images** go through `next/image` with a loader (`lib/image-loader.ts`) that asks the Sanity image CDN for the right width and format, so Next.js doesn't re-process them.

[ADR 002](../../docs/adr/002-rendering-and-routing.md) explains these choices.

## Tests

| Command                                        | What it runs                                                                             |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `pnpm --filter @marketing-blocks/web test`     | Unit tests for the helpers in `lib/`                                                     |
| `pnpm --filter @marketing-blocks/web test:e2e` | Playwright against the production build, desktop and mobile: axe, routing, no-JS filters |

Run `pnpm build` before `test:e2e`; it starts `next start` on port 3200 with the sample content.
