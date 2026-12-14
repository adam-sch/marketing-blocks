# marketing-blocks

[![CI](https://github.com/adam-sch/marketing-blocks/actions/workflows/ci.yml/badge.svg)](https://github.com/adam-sch/marketing-blocks/actions/workflows/ci.yml)

A starter for B2B marketing sites: a library of page sections that marketers assemble in their CMS, rendered from one typed, CMS-neutral content model so the same pages can come from Sanity or headless WordPress.

![The sample Acme Cloud home page, rendered from fixture data in Storybook](docs/images/home-page.webp)

> **Status:** Phases 1 to 4 of 5 are done: the content model, the block library, the Next.js app, and adapters for Sanity and WordPress, held to one contract by tests. The [live demo](https://marketing-blocks.vercel.app) serves the sample content, and every block is in the [hosted Storybook](https://marketing-blocks-storybook.vercel.app). A demo that reads from Sanity comes next (see [Roadmap](#roadmap)). All sample content belongs to Acme Cloud, a fictional company.

## What's in it

- **One content model, any CMS.** Every block has a Zod schema in `packages/content`, and its TypeScript type is inferred from that schema. CMS adapters map their data to these types and validate it before returning, so bad CMS data fails loudly in development instead of rendering a broken page. ([ADR 001](docs/adr/001-normalize-at-adapter-boundary.md))
- **Sanity or WordPress, same site.** Set `CMS=sanity` or `CMS=wordpress`. Sanity gets Studio schemas, typed GROQ queries, and the Presentation tool for click-to-edit preview. WordPress gets a plugin with a native block per section, read through WPGraphQL, with preview from the editor's Preview button. Both refresh the site on publish.
- **Adapters held to one contract.** A contract test serves the sample content through the in-memory, Sanity, and WordPress adapters and requires deep-equal pages, settings, redirects, and resource results. It runs in CI without a network or an account.
- **Twelve blocks** for marketing pages: Hero, LogoWall, FeatureGrid, Stats, Quote, Pricing, ResourceList, CTA, FAQ, RichText, Media, and FormEmbed.
- **Server components first.** Blocks render on the server. Only four modules ship client JavaScript: the pricing period toggle, the logo marquee's pause button, the Lottie player, and a reduced-motion hook. A test fails if another module adds `'use client'`.
- **A resource center that works without JavaScript.** Search, filters, and pagination live in the URL. The filters are a plain GET form and the pages are plain links, so every state has a shareable URL.
- **Accessibility checked on every story.** Each Storybook story runs as a test in Chromium with axe, and any violation fails CI. Blocks use real landmarks and heading levels, visible focus rings, and native controls (`<details>`, radio groups, GET forms). Animations respect reduced motion, and anything that loops has a pause control (WCAG 2.2.2).
- **Performance-minded defaults.** Every route loads 152.4 kB of compressed JavaScript, most of it React and the Next.js router, and CI fails a route that goes over its budget. The hero image is treated as the LCP element (eager, `fetchpriority="high"`, preloaded). Every image carries its intrinsic size to prevent layout shift. The Lottie player loads only when it nears the viewport.
- **Structured data.** The FAQ block outputs `FAQPage` JSON-LD from the same content it renders, escaped so content can't break out of the script tag.
- **Framework-agnostic blocks.** Blocks render a plain `<img>` and `<a>` by default. A Next.js app passes `next/image` and `next/link` through a `components` prop.

## Architecture

```mermaid
flowchart LR
  subgraph CMS
    S[Sanity<br/>GROQ]
    W[WordPress<br/>WPGraphQL + Gutenberg]
    M[In-memory<br/>sample data]
  end
  subgraph content["packages/content"]
    A[ContentAdapter]
    Z[Zod schemas]
    P[Normalized Page]
  end
  subgraph blocks["packages/blocks"]
    R[BlockRenderer]
    B[Hero, Pricing, FAQ, ...]
  end
  S --> A
  W --> A
  M --> A
  A -->|validate| Z --> P --> R --> B
```

| Package                                                    | What it does                                                                                                                                                                                            |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`packages/content`](packages/content)                     | Zod schemas and types for blocks, pages, site settings, resources, and redirects; the `ContentAdapter` interface; validation; URL helpers for resource filters; an in-memory adapter and sample content |
| [`packages/blocks`](packages/blocks)                       | React components for every block, `BlockRenderer`, design tokens, and Storybook                                                                                                                         |
| [`packages/adapter-sanity`](packages/adapter-sanity)       | GROQ queries, generated query types, and mappers from Sanity documents to the normalized model                                                                                                          |
| [`packages/adapter-wordpress`](packages/adapter-wordpress) | WPGraphQL queries and mappers from Gutenberg blocks, menus, and resources to the normalized model                                                                                                       |
| [`cms/sanity`](cms/sanity)                                 | Sanity Studio schemas for every block and document, and a script that seeds a dataset with the sample content                                                                                           |
| [`cms/wordpress`](cms/wordpress)                           | Local WordPress (wp-env), the `acme-blocks` plugin with a block per normalized block, and a WP-CLI seed for the sample content                                                                          |
| [`packages/contract`](packages/contract)                   | Contract tests: the memory, Sanity, and WordPress adapters must serve the sample content identically                                                                                                    |
| [`apps/web`](apps/web)                                     | The Next.js 16 site: prerendered pages, filtered resource views, CMS redirects, and end-to-end tests                                                                                                    |

### Key decisions

- [ADR 001: normalize CMS data at the adapter boundary](docs/adr/001-normalize-at-adapter-boundary.md)
- [ADR 002: prerender every page, and keep filtered views blocking](docs/adr/002-rendering-and-routing.md)
- [ADR 003: cache CMS reads until a publish expires them](docs/adr/003-caching-and-revalidation.md)
- [ADR 004: WordPress blocks use native attributes, not ACF Blocks](docs/adr/004-wordpress-blocks-native-attributes.md)
- **TypeScript 7 and Biome.** TypeScript 7 is the current release, but `typescript-eslint` doesn't support it yet, so Biome handles linting and formatting. Storybook still needs the TypeScript 6 API to read prop types, so `packages/blocks` installs both side by side.
- **Source condition for development.** Packages export their TypeScript source under a custom `@marketing-blocks/source` condition. Typecheck, tests, and Storybook use the source directly; `pnpm build` emits `dist/` with declarations for everything else.

## Editing

Editors build pages from the same twelve blocks in either CMS. Here, a heading changes in the WordPress block editor; on update, the plugin sends a signed request to the site, which expires its cache, and the next visit shows the change.

![Editing the hero heading in the WordPress block editor, then the site showing the new heading](docs/images/edit-in-wordpress.gif)

In Sanity, the Studio is embedded at `/studio`, and its Presentation tool shows the page beside the editor, with click-to-edit overlays on drafts.

## The Next.js app

[`apps/web`](apps/web) renders every page from the CMS chosen with `CMS=` (the sample content by default):

```tsx
// app/(site)/[[...slug]]/page.tsx (simplified)
export default async function CmsPage({ params }: Props) {
  const page = await getPage(slugFromParams((await params).slug)); // 'use cache', tagged for revalidation
  if (!page) notFound();
  return <PageBlocks page={page} />; // BlockRenderer with next/image and next/link
}
```

- Every page prerenders, including the resource center's default view. Filtered views (`?topic=security`) are rewritten by `proxy.ts` to a route that renders before responding, so the results are in the HTML without JavaScript. [ADR 002](docs/adr/002-rendering-and-routing.md) explains why.
- `parseResourceQuery` treats the URL as untrusted: unknown types and topics are ignored, the page number is clamped, and search text is trimmed and capped.
- CMS redirects answer with a real `308` or `307` from `proxy.ts`, and unknown paths with a real `404`.
- CMS reads are cached until a publish: a signed Sanity webhook to `/api/revalidate`, or a signed request from the WordPress plugin to `/api/revalidate/wordpress`, expires them. [ADR 003](docs/adr/003-caching-and-revalidation.md) covers the trade-offs.
- Sanity Studio is embedded at `/studio`. Its Presentation tool previews drafts in draft mode with click-to-edit overlays. WordPress's Preview button opens the same draft mode with the latest autosave; see [`apps/web`](apps/web#editing-and-preview).
- Styles: import Tailwind, then `@import "@marketing-blocks/blocks/styles.css";`. Set `--mb-font-display`, `--mb-font-heading`, and `--mb-font-body` with `next/font` to load Outfit, Inter, and Lato.

## Run it locally

Requires Node.js 22.12 or later and pnpm 10.

```bash
pnpm install
pnpm storybook                              # http://localhost:6006
pnpm --filter @marketing-blocks/web dev     # http://localhost:3000, on the sample content
```

No environment variables are needed for the sample content. To read from Sanity, see [`apps/web/.env.example`](apps/web/.env.example) and [`cms/sanity`](cms/sanity). For WordPress, [`cms/wordpress`](cms/wordpress) starts a local site in Docker and seeds it with the sample content:

```bash
pnpm --filter @marketing-blocks/wordpress start   # http://localhost:8888, needs Docker
pnpm --filter @marketing-blocks/wordpress seed
CMS=wordpress pnpm --filter @marketing-blocks/web dev
```

| Command                | What it does                                                                     |
| ---------------------- | -------------------------------------------------------------------------------- |
| `pnpm storybook`       | Storybook with every block, page, and the design tokens                          |
| `pnpm test`            | Unit tests, plus every story rendered in Chromium with interaction tests and axe |
| `pnpm typecheck`       | TypeScript in strict mode across the workspace                                   |
| `pnpm lint`            | Biome lint and format check                                                      |
| `pnpm test:e2e`        | Playwright end-to-end tests of the web app, desktop and mobile (after a build)   |
| `pnpm build`           | Build `dist/` for each package and the web app                                   |
| `pnpm build-storybook` | Static Storybook in `packages/blocks/storybook-static`                           |
| `pnpm check`           | All of the above, in order                                                       |

The site is deployed at [marketing-blocks.vercel.app](https://marketing-blocks.vercel.app) and Storybook at [marketing-blocks-storybook.vercel.app](https://marketing-blocks-storybook.vercel.app). To deploy your own copies to Vercel, see [docs/deploy.md](docs/deploy.md).

Story tests run in Chromium through Playwright. Install it once with `pnpm --filter @marketing-blocks/blocks exec playwright install chromium`.

## Tests and CI

- **Unit tests (Vitest):** schemas, validation modes, URL query parsing, the in-memory adapter, rich-text flattening, JSON-LD escaping, price and date formatting, and server-rendered output (for example, that the resource list renders a working GET form with no client code). Both adapters have tests for every mapper, and the revalidation routes for their signature checks.
- **Round trips:** the Sanity seed's documents run through the adapter's real GROQ queries with groq-js; WordPress responses recorded from a seeded local site replay through its adapter. Each must reproduce the sample content exactly.
- **Contract test:** [`packages/contract`](packages/contract) holds the in-memory, Sanity, and WordPress adapters to the same behavior and requires deep-equal output across all three.
- **Story tests (Storybook + Vitest browser mode):** every story renders in Chromium and must pass axe. Interaction tests cover the pricing toggle (mouse and arrow keys), the resource filters (filter, search, clear, paginate), the logo marquee's pause control, the Lottie pause control, and the FAQ disclosures.
- **End-to-end tests (Playwright):** the production build on the sample content, desktop and mobile. Every page passes axe; the tests also cover keyboard use (every Tab stop on the kitchen-sink page shows focus), redirect status codes, the 404 page, canonical URLs and the sitemap, the pricing toggle, the menus, the resource filters with and without JavaScript, and a JavaScript budget per route.
- **Visual snapshots:** full-page screenshots of four pages on desktop and mobile, compared in the official Playwright Docker image so rendering matches between machines.
- **CI (GitHub Actions):** on every pull request and every push to `main`: install, Biome, PHP lint, builds, typecheck, unit, story, and contract tests, end-to-end tests, visual snapshots, Sanity schema and query type checks, and a Storybook build uploaded as an artifact.

## Roadmap

| Phase                                                            | Scope                                                                                          | Status                  |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------- |
| [Phase 1](https://github.com/adam-sch/marketing-blocks/issues/1) | Workspace, content model, block library, Storybook, CI                                         | Done                    |
| [Phase 2](https://github.com/adam-sch/marketing-blocks/issues/2) | Sanity adapter, Studio schemas, Presentation tool, revalidation, and the Next.js app           | Done, except the deploy |
| [Phase 3](https://github.com/adam-sch/marketing-blocks/issues/3) | WordPress adapter, `acme-blocks` plugin, preview, revalidation, seed script                    | Done                    |
| [Phase 4](https://github.com/adam-sch/marketing-blocks/issues/4) | Adapter contract test, kitchen-sink Playwright tests with axe and visual snapshots, JS budgets | Done                    |
| [Phase 5](https://github.com/adam-sch/marketing-blocks/issues/5) | Docs, editing demos, and a hosted Storybook                                                    | In progress             |

Later: a Payload adapter. Payload 3 runs inside a Next.js app, and the `ContentAdapter` interface is meant to make that a small addition.

Adding a block? See [docs/adding-a-block.md](docs/adding-a-block.md).

## License

[MIT](LICENSE)
