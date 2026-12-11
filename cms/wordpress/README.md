# WordPress

Local WordPress for the marketing-blocks content model, run with [`@wordpress/env`](https://www.npmjs.com/package/@wordpress/env) (needs Docker), and the `acme-blocks` plugin that turns it into a headless CMS for `apps/web`.

```bash
pnpm --filter @marketing-blocks/wordpress start   # build the editor script, start WordPress
pnpm --filter @marketing-blocks/wordpress seed    # load the Acme Cloud sample content
```

- Site: http://localhost:8888 (admin: http://localhost:8888/wp-admin, user `admin`, password `password`)
- GraphQL: http://localhost:8888/graphql
- Stop with `pnpm --filter @marketing-blocks/wordpress stop`.

## Plugins

`.wp-env.json` pins each one:

| Plugin                    | Why                                                                        |
| ------------------------- | -------------------------------------------------------------------------- |
| WPGraphQL                 | The GraphQL API the adapter reads                                          |
| WPGraphQL Content Blocks  | Exposes each page's blocks, with typed attributes, as `editorBlocks`       |
| Advanced Custom Fields    | The resource details field group                                           |
| WPGraphQL for ACF         | Exposes that field group as `resourceDetails`                              |
| `acme-blocks` (this repo) | Blocks, content types, settings, GraphQL fields, preview, and revalidation |

## What `acme-blocks` adds

- **Blocks:** one per normalized block, in `acme-blocks/blocks/*/block.json`, with an editor form built from `src/blocks.js`. Pages can use these plus core paragraph, heading, list, image, buttons, and quote blocks. [ADR 004](../../docs/adr/004-wordpress-blocks-native-attributes.md) explains why the blocks use native attributes instead of ACF Blocks.
- **Resources:** the `acme_resource` post type (title, excerpt as the summary, featured image), the `acme_resource_type` and `acme_topic` taxonomies, and an ACF field group for the link and the gated flag.
- **Redirects:** the `acme_redirect` post type. The title is the old path.
- **Page SEO:** title, description, canonical URL, noindex, and social image, in the editor's sidebar.
- **Site settings:** Settings → Acme Cloud (front-end URL, default SEO, footer legal line, secrets). Menus go in three locations: header navigation, header button, and footer columns.
- **GraphQL:** `acmeSeo` on pages, `acmeSiteSettings`, `acmeRedirects`, `acmeResourceSearch` (filters, phrase search, and a total), and `rawTitle`/`rawExcerpt` (the text without `wptexturize`).
- **Preview:** with a front-end URL and a preview secret set, the editor's Preview button opens the site's `/api/draft-mode/wordpress` route.
- **Revalidation:** with a revalidation secret set, publishing posts a signed request to the site's `/api/revalidate/wordpress`.

## Sample content

`pnpm seed` converts the sample content in `@marketing-blocks/content` into a plan (`seed/to-wordpress.ts`, written to `seed/plan.json`), then applies it with WP-CLI (`seed/seed.php`): uploads the assets, and creates the terms, resources, redirects, pages, and menus. It runs again safely, updating what it created. Set `ACME_FRONTEND_URL` to point the site settings at a front end other than the sample `https://acme-cloud.example`.

The seed allows SVG, JSON, and WebVTT uploads for its own run only.
