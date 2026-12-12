# Sanity Studio

The Sanity Studio for the marketing-blocks content model: schemas, desk structure, and config. `createStudioConfig` builds the config, so the standalone Studio in this folder and a Studio embedded in a Next.js app share one schema.

## Content model

| Type                                                  | Kind      | Maps to                                        |
| ----------------------------------------------------- | --------- | ---------------------------------------------- |
| `page`                                                | document  | `Page`: title, slug, SEO, and a `blocks` array |
| `heroBlock`, `pricingBlock`, …                        | object    | One per normalized block type, such as `hero`  |
| `resource`                                            | document  | `Resource`                                     |
| `resourceType`, `topic`                               | document  | Taxonomy terms for resources and filters       |
| `siteSettings`                                        | singleton | Site name, URL, home page, default SEO         |
| `navigation`                                          | singleton | Main menu, header button, footer               |
| `redirect`                                            | document  | `Redirect`                                     |
| `link`, `accessibleImage`, `media`, `seo`, `richText` | object    | Shared field types                             |

Some choices worth knowing:

- **Block names.** Each block's Sanity type is its normalized `type` plus `Block`, such as `pricingBlock` for `pricing`. A test fails if a normalized block type has no Sanity type, or if one is missing from the page's `blocks` array.
- **Validation from the content model.** Fields such as link URLs, slugs, and anchors are checked with the Zod schemas from `@marketing-blocks/content`, so an editor sees the same rule the adapter enforces.
- **Links** take a page reference or a URL. A page reference follows the page when its slug changes.
- **Alt text** is required on every image unless the editor marks it decorative.
- **The home page** is picked in Site settings instead of having a reserved slug, so it can be swapped without renaming pages.
- **Rich text** allows only what the shared rich-text tree can express: paragraphs, h2 to h6, nested lists, quotes, images, and buttons. The page's h1 belongs to the hero.

## Run it

```bash
cp .env.example .env    # then set SANITY_STUDIO_PROJECT_ID
pnpm --filter @marketing-blocks/content build
pnpm --filter @marketing-blocks/sanity-studio dev    # http://localhost:3333
```

The Studio reads `@marketing-blocks/content` from its build output, so build that package first.

| Script            | What it does                                                       |
| ----------------- | ------------------------------------------------------------------ |
| `dev`             | The Studio on port 3333                                            |
| `studio:build`    | A static Studio build in `dist/`                                   |
| `deploy`          | Deploy the Studio to `<name>.sanity.studio` (needs `sanity login`) |
| `schema:extract`  | Write `schema.json`, which TypeGen reads                           |
| `schema:validate` | Check the schema for errors                                        |
| `test`            | Unit tests for the schema                                          |

CI validates the schema and fails if `schema.json` or the generated query types are out of date.

## Sample content

`scripts/seed.ts` writes the Acme Cloud sample content from `@marketing-blocks/content/fixtures` to the dataset: it uploads the images, video, captions, and Lottie file, then writes pages, resources, taxonomy, redirects, and both singletons.

```bash
pnpm exec sanity login                                       # once, or set SANITY_AUTH_TOKEN
pnpm --filter @marketing-blocks/sanity-studio seed --dry-run # list what it would write
pnpm --filter @marketing-blocks/sanity-studio seed
```

Documents have fixed ids and are written with `createOrReplace`, so running it again resets the sample content instead of duplicating it. Links to seeded pages become page references.

`src/seed/round-trip.test.ts` checks the seed against the adapter: it converts the sample content to Sanity documents, reads them back through the Sanity adapter's real GROQ queries (run locally with groq-js), and requires every page, the site settings, the redirects, and a set of resource queries to equal what the in-memory adapter returns for the same content.
