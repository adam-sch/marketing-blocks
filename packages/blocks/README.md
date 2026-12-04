# @marketing-blocks/blocks

React components for marketing page sections. Each block takes one normalized object from `@marketing-blocks/content` and renders it; blocks never fetch data or know which CMS it came from.

## Blocks

| Block        | Component      | Client JS              |
| ------------ | -------------- | ---------------------- |
| Hero         | `Hero`         | Only with Lottie media |
| LogoWall     | `LogoWall`     | Marquee pause button   |
| FeatureGrid  | `FeatureGrid`  | None                   |
| Stats        | `Stats`        | None                   |
| Quote        | `Quote`        | None                   |
| Pricing      | `Pricing`      | Monthly/annual toggle  |
| ResourceList | `ResourceList` | None                   |
| CTA          | `Cta`          | None                   |
| FAQ          | `Faq`          | None                   |
| RichText     | `RichText`     | None                   |
| Media        | `MediaBlock`   | Only with Lottie media |
| FormEmbed    | `FormEmbed`    | None (placeholder)     |

`BlockRenderer` renders a page's `blocks` array in order and picks the component for each `type`. Adding a block type to the content model without a component here is a type error.

## Usage

```tsx
import { BlockRenderer } from '@marketing-blocks/blocks';

<BlockRenderer
  blocks={page.blocks}
  pathname="/resources"
  searchParams={searchParams} // the request's query, for resource lists
  resources={resources} // from loadResourceLists()
  components={{ Image, Link }} // optional: next/image and next/link wrappers
/>;
```

### Styles

The package ships Tailwind classes and a stylesheet with the design tokens. In the app's CSS:

```css
@import "tailwindcss";
@import "@marketing-blocks/blocks/styles.css";
```

`styles.css` registers the package as a Tailwind source, so the app's build picks up the classes the blocks use.

Fonts come from the app. Set these variables (with `next/font`'s `variable` option, for example):

| Variable            | Font   |
| ------------------- | ------ |
| `--mb-font-display` | Outfit |
| `--mb-font-heading` | Inter  |
| `--mb-font-body`    | Lato   |

### Image and link components

Blocks render a plain `<img>` and `<a>` by default. Pass `components={{ Image, Link }}` to swap in framework components. `Image` receives `{ image, sizes, priority, className }`, where `priority` marks the LCP image; `Link` receives anchor props.

## Storybook

```bash
pnpm storybook          # dev server on :6006
pnpm test:storybook     # every story in Chromium, with play functions and axe
pnpm build-storybook
```

Stories render the sample Acme Cloud content from `@marketing-blocks/content/fixtures`. The `Pages` stories render whole pages through `BlockRenderer`.
