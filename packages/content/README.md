# @marketing-blocks/content

The CMS-neutral content model: Zod schemas, the TypeScript types inferred from them, and the `ContentAdapter` interface every CMS adapter implements.

## What's in it

| Export                                                                 | Purpose                                                                                      |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `blockSchema`, `blockSchemas`, `Block`, `HeroBlock`, …                 | One schema per block, combined into a union discriminated on `type`                          |
| `pageSchema`, `siteSettingsSchema`, `resourceSchema`, `redirectSchema` | Page-level and site-level models                                                             |
| `richTextSchema`, `RichText`                                           | The shared rich-text tree that Portable Text and Gutenberg both map to                       |
| `ContentAdapter`                                                       | The interface each CMS adapter implements                                                    |
| `parsePage`, `parseSiteSettings`, …                                    | Validate adapter output; throw `ContentValidationError` with the source and the failing path |
| `parseResourceQuery`, `resourceQueryHref`, `getPagination`             | Read and write resource-list filter state as URL search params                               |
| `loadResourceLists`                                                    | Fetch results for every resource list on a page in one call                                  |
| `createMemoryAdapter`                                                  | A `ContentAdapter` over in-memory data, for stories and tests                                |
| `@marketing-blocks/content/fixtures`                                   | Sample Acme Cloud content (a fictional brand)                                                |

## Validation modes

```ts
import { parsePage } from '@marketing-blocks/content';

// Strict (default): any invalid block throws.
const page = parsePage(raw, { source: 'sanity' });

// Lenient: drop invalid blocks and report them, keep the page up.
const page = parsePage(raw, {
  source: 'sanity',
  strict: false,
  onInvalidBlock: ({ index, type, error }) => console.error(error),
});
```

## Sample assets

The fixtures reference images, a video, and a Lottie file under `/fixtures/…`. The files live in `assets/`; serve that folder at `/fixtures` to use them.
