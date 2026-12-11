# marketing-blocks

[![CI](https://github.com/adam-sch/marketing-blocks/actions/workflows/ci.yml/badge.svg)](https://github.com/adam-sch/marketing-blocks/actions/workflows/ci.yml)

A starter for B2B marketing sites: a library of page sections that marketers assemble in their CMS, rendered from one typed, CMS-neutral content model so the same pages can come from Sanity or headless WordPress.

![The sample Acme Cloud home page, rendered from fixture data in Storybook](docs/images/home-page.webp)

> **Status:** Phase 1 of 5. The content model, the block library, and Storybook are done. The Next.js app and the CMS adapters come next (see [Roadmap](#roadmap)). All sample content belongs to Acme Cloud, a fictional company.

## What's in it

- **One content model, any CMS.** Every block has a Zod schema in `packages/content`, and its TypeScript type is inferred from that schema. CMS adapters map their data to these types and validate it before returning, so bad CMS data fails loudly in development instead of rendering a broken page. ([ADR 001](docs/adr/001-normalize-at-adapter-boundary.md))
- **Twelve blocks** for marketing pages: Hero, LogoWall, FeatureGrid, Stats, Quote, Pricing, ResourceList, CTA, FAQ, RichText, Media, and FormEmbed.
- **Server components first.** Blocks render on the server. Only four modules ship client JavaScript: the pricing period toggle, the logo marquee's pause button, the Lottie player, and a reduced-motion hook. A test fails if another module adds `'use client'`.
- **A resource center that works without JavaScript.** Search, filters, and pagination live in the URL. The filters are a plain GET form and the pages are plain links, so every state has a shareable URL.
- **Accessibility checked on every story.** Each Storybook story runs as a test in Chromium with axe, and any violation fails CI. Blocks use real landmarks and heading levels, visible focus rings, and native controls (`<details>`, radio groups, GET forms). Animations respect reduced motion, and anything that loops has a pause control (WCAG 2.2.2).
- **Performance-minded defaults.** The hero image is treated as the LCP element (eager, `fetchpriority="high"`, preloaded). Every image carries its intrinsic size to prevent layout shift. The Lottie player loads only when it nears the viewport.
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
  S -.->|Phase 2| A
  W -.->|Phase 3| A
  M --> A
  A -->|validate| Z --> P --> R --> B
```

| Package                                | What it does                                                                                                                                                                                            |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`packages/content`](packages/content) | Zod schemas and types for blocks, pages, site settings, resources, and redirects; the `ContentAdapter` interface; validation; URL helpers for resource filters; an in-memory adapter and sample content |
| [`packages/blocks`](packages/blocks)   | React components for every block, `BlockRenderer`, design tokens, and Storybook                                                                                                                         |

### Key decisions

- [ADR 001: normalize CMS data at the adapter boundary](docs/adr/001-normalize-at-adapter-boundary.md)
- **TypeScript 7 and Biome.** TypeScript 7 is the current release, but `typescript-eslint` doesn't support it yet, so Biome handles linting and formatting. Storybook still needs the TypeScript 6 API to read prop types, so `packages/blocks` installs both side by side.
- **Source condition for development.** Packages export their TypeScript source under a custom `@marketing-blocks/source` condition. Typecheck, tests, and Storybook use the source directly; `pnpm build` emits `dist/` with declarations for everything else.

## Using the blocks in a Next.js app

`apps/web` arrives in Phase 2. It will wire a page like this:

```tsx
// app/[[...slug]]/page.tsx
import { loadResourceLists, type SearchParams } from '@marketing-blocks/content';
import { BlockRenderer } from '@marketing-blocks/blocks';
import { notFound } from 'next/navigation';
import { adapter } from '@/lib/content'; // picks Sanity or WordPress from CMS=…
import { blockComponents } from '@/lib/block-components'; // next/image and next/link wrappers

type Props = {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<SearchParams>;
};

export default async function Page({ params, searchParams }: Props) {
  const { slug = [] } = await params;
  const page = await adapter.getPage(slug.join('/'), { preview: false });
  if (!page) notFound();

  // Resource lists keep their state in the URL, so the request's search params
  // are the whole state: parse them, fetch on the server, render.
  const query = await searchParams;
  const resources = await loadResourceLists(page.blocks, adapter, query);

  return (
    <main>
      <BlockRenderer
        blocks={page.blocks}
        pathname={`/${page.slug}`}
        searchParams={query}
        resources={resources}
        components={blockComponents}
      />
    </main>
  );
}
```

- `parseResourceQuery` treats the URL as untrusted: unknown types and topics are ignored, the page number is clamped, and search text is trimmed and capped.
- Reading `searchParams` makes a request dynamic. Phase 2 keeps pages without a resource list static and records the caching approach in an ADR.
- Styles: import Tailwind, then `@import "@marketing-blocks/blocks/styles.css";`. Set `--mb-font-display`, `--mb-font-heading`, and `--mb-font-body` with `next/font` to load Outfit, Inter, and Lato.

## Run it locally

Requires Node.js 22.12 or later and pnpm 10.

```bash
pnpm install
pnpm storybook   # http://localhost:6006
```

There are no environment variables yet. The CMS phases will add an `.env.example`.

| Command                | What it does                                                                     |
| ---------------------- | -------------------------------------------------------------------------------- |
| `pnpm storybook`       | Storybook with every block, page, and the design tokens                          |
| `pnpm test`            | Unit tests, plus every story rendered in Chromium with interaction tests and axe |
| `pnpm typecheck`       | TypeScript in strict mode across the workspace                                   |
| `pnpm lint`            | Biome lint and format check                                                      |
| `pnpm build`           | Build `dist/` for each package                                                   |
| `pnpm build-storybook` | Static Storybook in `packages/blocks/storybook-static`                           |
| `pnpm check`           | All of the above, in order                                                       |

Story tests run in Chromium through Playwright. Install it once with `pnpm --filter @marketing-blocks/blocks exec playwright install chromium`.

## Tests and CI

- **Unit tests (Vitest):** schemas, validation modes, URL query parsing, the in-memory adapter, rich-text flattening, JSON-LD escaping, price and date formatting, and server-rendered output (for example, that the resource list renders a working GET form with no client code).
- **Story tests (Storybook + Vitest browser mode):** every story renders in Chromium and must pass axe. Interaction tests cover the pricing toggle (mouse and arrow keys), the resource filters (filter, search, clear, paginate), the logo marquee's pause control, the Lottie pause control, and the FAQ disclosures.
- **CI (GitHub Actions):** on every pull request and every push to `main`: install, typecheck, Biome, unit and story tests, package builds, and a Storybook build uploaded as an artifact.

## Roadmap

| Phase                                                            | Scope                                                                                          |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [Phase 1](https://github.com/adam-sch/marketing-blocks/issues/1) | Workspace, content model, block library, Storybook, CI                                         |
| [Phase 2](https://github.com/adam-sch/marketing-blocks/issues/2) | Sanity adapter, Studio schemas, Presentation tool, revalidation, and the Next.js app           |
| [Phase 3](https://github.com/adam-sch/marketing-blocks/issues/3) | WordPress adapter, `acme-blocks` plugin, preview, revalidation, seed script                    |
| [Phase 4](https://github.com/adam-sch/marketing-blocks/issues/4) | Adapter contract test, kitchen-sink Playwright tests with axe and visual snapshots, JS budgets |
| [Phase 5](https://github.com/adam-sch/marketing-blocks/issues/5) | Docs, editing demos, and a hosted Storybook                                                    |

Later: a Payload adapter. Payload 3 runs inside a Next.js app, and the `ContentAdapter` interface is meant to make that a small addition.

Adding a block? See [docs/adding-a-block.md](docs/adding-a-block.md).

## License

[MIT](LICENSE)
