# Adding a block

A block touches every layer, from the content model to each CMS. Work through this list in order; the type system catches most missed steps.

## Content model (`packages/content`)

- [ ] Add a Zod schema in `src/schemas/blocks.ts`. Spread `blockBase` and give it a unique `type` literal.
- [ ] Add the schema to `blockSchema` (the discriminated union) and to `blockSchemas`.
- [ ] Export the inferred type, such as `export type VideoGalleryBlock = z.infer<typeof videoGalleryBlockSchema>`.
- [ ] Add a sample in `src/fixtures/blocks.ts`, and add it to the kitchen-sink page in `src/fixtures/pages.ts`.
- [ ] Add schema tests for required fields and edge cases (empty arrays, missing images, unsafe links).

## Component (`packages/blocks`)

- [ ] Add the component in `src/blocks/<name>/`. Start from `Section` and `SectionHeader`, and take `BlockProps<YourBlock>`.
- [ ] Add a case to `renderBlock` in `src/BlockRenderer.tsx`. Until you do, the `never` check fails the build.
- [ ] Keep it a server component. If it truly needs the browser, put the interactive part in a small client component, pass server-rendered children into it, and add the file to `expectedClientModules` in `src/client-boundary.test.ts`.
- [ ] Export it from `src/index.ts`.

## Story and tests

- [ ] Add `<Name>.stories.tsx` with a story per meaningful variant, using fixtures.
- [ ] Add a play function for any interaction. Every story already runs axe in CI.
- [ ] Add unit tests for any pure helpers and for server-rendered output that must work without JavaScript.

## Sanity

- [ ] Add `cms/sanity/src/schema-types/blocks/<name>.ts` with `defineBlock`, and add it to `blockSchemaTypes` in `blocks/index.ts`. The page's `blocks` array picks it up from there.
- [ ] Run `pnpm --filter @marketing-blocks/sanity-studio schema:extract`.
- [ ] Add a `_type == "<name>Block" => { … }` projection to `blocks` in `packages/adapter-sanity/src/queries.ts`.
- [ ] Run `pnpm --filter @marketing-blocks/sanity-studio typegen`. Until the next step, the `never` check in `mapBlock` fails typecheck.
- [ ] Add a case to `mapBlock` in `packages/adapter-sanity/src/mappers/blocks.ts`.
- [ ] Add the block to the test dataset in `packages/adapter-sanity/src/__fixtures__/dataset.ts` and assert on its mapped output.

## WordPress

- [ ] Add `cms/wordpress/acme-blocks/blocks/<name>/block.json` with attributes that match the normalized fields one-to-one ([ADR 004](adr/004-wordpress-blocks-native-attributes.md)). Use `object` or `array` attributes for nested fields, and add `"anchor": true` under `supports` if the block takes an anchor.
- [ ] Add its editor fields to `cms/wordpress/acme-blocks/src/blocks.js`. If it holds rich text or child blocks, give it `innerBlocks` there instead of fields.
- [ ] Add the block's case to `Converter.block` in `cms/wordpress/seed/to-wordpress.ts`, so the seed can write it.
- [ ] Add an `... on Acme<Name> { attributes { … } }` fragment to `blockFields` in `packages/adapter-wordpress/src/queries.ts`.
- [ ] Add a case to `mapAcmeBlock` in `packages/adapter-wordpress/src/mappers/blocks.ts`, and a unit test for anything beyond copying attributes.
- [ ] Add the block to the kitchen-sink page, then reseed WordPress and re-record the fixtures (see the adapter's [README](../packages/adapter-wordpress/README.md#tests)). The round-trip test fails until the mapped block deep-equals the sample content.

## Contract and snapshots

- [ ] Run `pnpm --filter @marketing-blocks/contract test`. With the block in the kitchen-sink page and the WordPress fixtures re-recorded, the memory, Sanity, and WordPress adapters must produce deep-equal pages.
- [ ] Adding the block to the kitchen-sink page changes its visual snapshots. Run `pnpm --filter @marketing-blocks/web test:visual:docker --update-snapshots` after `pnpm build`, check the new images, and commit them.
- [ ] Run `pnpm --filter @marketing-blocks/web test:e2e`. If the block ships client JavaScript and a route goes over its budget in `apps/web/js-budgets.json`, make the code smaller, or raise the budget in the same pull request and say why.
