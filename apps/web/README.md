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
| `wordpress`        | The WPGraphQL endpoint in `WORDPRESS_GRAPHQL_URL`                     |

To fill a Sanity dataset with the same sample content, run `pnpm --filter @marketing-blocks/sanity-studio seed` (see [`cms/sanity`](../../cms/sanity)). For WordPress, [`cms/wordpress`](../../cms/wordpress) runs a local site with `pnpm --filter @marketing-blocks/wordpress start` and seeds it with `seed`; `WORDPRESS_GRAPHQL_URL` in `.env.example` already points at it.

## How a request is served

- **Pages** prerender at build time from `generateStaticParams`. Every CMS read goes through a `'use cache'` function in `lib/content.ts` with `cacheLife('max')`, tagged so a CMS webhook can expire it.
- **Resource lists** prerender their first page. `proxy.ts` rewrites a filtered request (`/resources?topic=security`) to `app/resource-query`, which renders before responding, so results are in the HTML without JavaScript.
- **Redirects** from the CMS are answered in `proxy.ts` with a real `308` or `307`, and **unknown paths** get the static 404 page with a real `404`.
- **Images** go through `next/image` with a loader (`lib/image-loader.ts`) that asks the Sanity image CDN for the right width and format, so Next.js doesn't re-process them. WordPress uploads are served as they are.

- **Publishing** expires the cache: a Sanity webhook POSTs to `/api/revalidate`, and the WordPress plugin POSTs to `/api/revalidate/wordpress`. Each route checks the request's signature and expires its CMS's cache tag (`sanity` or `wordpress`).

[ADR 002](../../docs/adr/002-rendering-and-routing.md) and [ADR 003](../../docs/adr/003-caching-and-revalidation.md) explain these choices.

## Editing and preview

The Studio is embedded at [`/studio`](http://localhost:3000/studio), built from the shared config in [`cms/sanity`](../../cms/sanity). It needs `NEXT_PUBLIC_SANITY_PROJECT_ID`, and the site's origin (such as `http://localhost:3000`) added as a CORS origin with credentials in the Sanity project's API settings.

The Studio's **Presentation** tool shows the site beside the editor:

1. Presentation calls `/api/draft-mode/enable` with a short-lived secret. The route checks it with `SANITY_API_READ_TOKEN` and turns on Next.js draft mode.
2. In draft mode, pages read drafts, uncached. Visible text carries stega encoding, so clicking a heading or paragraph in the preview opens its field. Only plain text fields are encoded; see `STEGA_TEXT_FIELDS` in `@marketing-blocks/adapter-sanity`.
3. Outside Presentation, a banner says drafts are showing and links to `/api/draft-mode/disable`.

Draft mode applies to pages; site settings, navigation, and resources show their published versions.

### WordPress preview

The `acme-blocks` plugin points WordPress's **Preview** button at `/api/draft-mode/wordpress` when the site's URL and a preview secret are set under **Settings → Acme Cloud** in WordPress:

1. The route checks the secret against `WORDPRESS_PREVIEW_SECRET`, looks up the page's path by its id, turns on draft mode, and redirects there.
2. In draft mode, pages read the latest autosave or revision, uncached. That needs a WordPress user who can edit pages and an Application Password for them (**Users → Profile → Application Passwords**), in `WORDPRESS_PREVIEW_USER` and `WORDPRESS_PREVIEW_PASSWORD`.
3. A banner says drafts are showing and links to `/api/draft-mode/disable`.

A page that has never been published has no address yet, so publish it once before previewing changes.

## Revalidation webhook

In [sanity.io/manage](https://www.sanity.io/manage), open the project, then **API → Webhooks → Create webhook**:

| Field       | Value                                   |
| ----------- | --------------------------------------- |
| URL         | `https://<your site>/api/revalidate`    |
| Dataset     | `production`                            |
| Trigger on  | Create, Update, Delete                  |
| Projection  | `{_type, _id}`                          |
| HTTP method | `POST`                                  |
| Secret      | The value of `SANITY_REVALIDATE_SECRET` |

The route answers `401` to an unsigned or wrongly signed request and `500` when the secret isn't set on the server.

### WordPress

The `acme-blocks` plugin sends the request itself when pages, resources, redirects, menus, resource terms, or its settings change. Under **Settings → Acme Cloud** in WordPress, set the site's URL and a revalidation secret, and put the same secret in `WORDPRESS_REVALIDATE_SECRET`. Requests are signed with an HMAC of a timestamp and the body, and the route rejects any more than five minutes old.

## Tests

| Command                                                  | What it runs                                                                                                        |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `pnpm --filter @marketing-blocks/web test`               | Unit tests for the helpers in `lib/`                                                                                |
| `pnpm --filter @marketing-blocks/web test:e2e`           | Playwright against the production build, desktop and mobile: axe, keyboard, routing, no-JS filters                  |
| `pnpm --filter @marketing-blocks/web test:visual:docker` | Full-page visual snapshots of the kitchen sink, home, pricing, and resources pages, in the Playwright image CI uses |

Run `pnpm build` before `test:e2e`; it starts `next start` on port 3200 with the sample content.

JavaScript budgets live in `js-budgets.json`: the compressed JavaScript each route may load on first visit, as the browser receives it. Every route currently loads 152.4 kB, most of it React and the Next.js router, and the budget is 165 kB. Raise a budget only in the pull request that needs it, and say why.

Visual snapshots compare against the baselines in `e2e/visual.spec.ts-snapshots`. Rendering differs slightly between machines, so they run in the official Playwright Docker image, locally and in CI. After an intended visual change, run `pnpm --filter @marketing-blocks/web test:visual:docker --update-snapshots`, look at the new images, and commit them.
