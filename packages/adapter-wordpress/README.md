# @marketing-blocks/adapter-wordpress

A `ContentAdapter` that reads pages, resources, site settings, and redirects from headless WordPress and returns the normalized types from `@marketing-blocks/content`.

It expects WordPress set up the way [`cms/wordpress`](../../cms/wordpress) sets it up: WPGraphQL, WPGraphQL Content Blocks, ACF with WPGraphQL for ACF, and the `acme-blocks` plugin.

```ts
import { createGraphqlFetch, createWordPressAdapter } from '@marketing-blocks/adapter-wordpress';

const adapter = createWordPressAdapter({
  fetch: createGraphqlFetch({
    endpoint: 'https://cms.example.com/graphql',
    // Only needed for preview: an editor's username and Application Password.
    previewAuth: { username: 'editor', password: process.env.WORDPRESS_PREVIEW_PASSWORD! },
  }),
});

const page = await adapter.getPage('pricing', { preview: false });
```

## How it works

```mermaid
flowchart LR
  Q[GraphQL queries<br/>queries.ts] --> F[WordPressFetch]
  F --> T[Block tree<br/>mappers/tree.ts]
  T --> M[Mappers<br/>mappers/*.ts]
  M --> V[Zod validation<br/>@marketing-blocks/content]
  V --> P[Normalized Page]
```

- **Queries** (`src/queries.ts`) use one inline fragment per block type. Blocks come from WPGraphQL Content Blocks as a flat list (`editorBlocks(flat: true)`), which keeps the query a fixed size however deeply blocks nest.
- **Mappers** (`src/mappers/`) do the real work, where it can be unit tested:
  - The block tree is rebuilt from each block's `clientId` and `parentClientId`. The `clientId` becomes the block's `key`.
  - `acme/*` block attributes match the normalized fields one-to-one ([ADR 004](../../docs/adr/004-wordpress-blocks-native-attributes.md)). Object and array attributes arrive as JSON strings; the mappers parse them and keep only the normalized fields, so an image's attachment `id` is dropped.
  - Core blocks (paragraph, heading, list, quote, image, buttons) become rich text. Their inline HTML is parsed into text, marks, links, and line breaks; other inline formatting keeps its text and loses the tag. Empty paragraphs are dropped, and an `h1` becomes an `h2`, because the page's `h1` belongs to the hero or page title.
  - Core blocks placed directly on a page, between `acme/*` blocks, are grouped into a rich text block.
  - The resource list block stores filter term slugs; the page query also returns the resource terms, so the mapper can add their labels.
  - The front page is served at the empty slug only. Its own WordPress slug (such as `home`) returns `null`, so the page has one URL.
  - Menu items that link to WordPress content carry WordPress URLs; they become root-relative paths.
- **Validation:** mapped data goes through the same `parsePage`, `parseSiteSettings`, and other validators as every adapter. Validation is strict by default; pass `strict: false` to drop an invalid block and report it through `onInvalidBlock` instead. A block the adapter doesn't know is reported, not silently skipped.

## Fetching

The adapter doesn't fetch on its own. It calls a `WordPressFetch` function with the query, its variables, whether to read unpublished changes, and cache tags:

- `createGraphqlFetch` posts to a WPGraphQL endpoint. Preview requests send an Application Password, because unpublished changes are only visible to signed-in users. Pass `init` to add `fetch` options per request, such as Next.js cache settings.
- `createReplayFetch` answers from recorded responses. The tests use it.
- An app can wrap either one to add caching. Every request carries the `wordpress` tag, plus one for its kind, such as `wordpress:page`.

Preview reads the latest autosave or revision of a published page (`asPreview`). A revision has no post meta, and its URI is the preview link, so the page query reads the address and SEO fields from the published page and only the title and blocks from the revision. `getPagePath` turns a page id from WordPress's preview link into the site path to open. A page that has never been published has no URI yet, so it can't be previewed by path.

## Search

Resource search is one phrase, matched case-insensitively in the title or summary by the `acme-blocks` plugin. That matches the in-memory adapter; Sanity matches word prefixes instead, so results can differ slightly there.

## Tests

```bash
pnpm --filter @marketing-blocks/adapter-wordpress test
```

- Unit tests cover the inline HTML parser, the block tree, rich text (nested lists, quotes, images, buttons), attribute parsing, menus, strict and lenient validation, and the GraphQL client.
- A round-trip test replays responses recorded from WordPress seeded with the sample content, and checks that every page, the site settings, the redirects, and a set of resource queries deep-equal what the in-memory adapter returns for the same content. Ids, block keys, and upload URLs are WordPress's own, so it ignores ids and keys and compares asset URLs by file name.

To record the responses again, start and seed WordPress, then run `record`:

```bash
pnpm --filter @marketing-blocks/wordpress start
pnpm --filter @marketing-blocks/wordpress seed
pnpm --filter @marketing-blocks/adapter-wordpress record
```

The recorder drives the real adapter, so the file holds exactly the requests it makes. Upload URLs are rewritten to `https://wp.example.com`, so recording on another port doesn't change the file.
