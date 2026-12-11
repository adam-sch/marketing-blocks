# 001. Normalize CMS data at the adapter boundary

- Status: accepted
- Date: 2026-12-04

## Context

The same marketing pages need to render from Sanity and from headless WordPress, and possibly from Payload later. Each CMS returns a different shape:

- Sanity returns documents shaped by GROQ projections, with Portable Text for rich text and `_key` on array items.
- WordPress (WPGraphQL Content Blocks) returns a flat list of Gutenberg blocks linked by `clientId` and `parentClientId`, with attributes as JSON and rich text as HTML.

If components read CMS data directly, every block needs a branch per CMS, CMS quirks leak into the design system, and adding a CMS means touching every component.

## Decision

Define one CMS-neutral content model in `packages/content` and convert to it at the edge.

- Every block has one Zod schema. The TypeScript types are inferred from the schemas, so the runtime check and the static type can't drift apart.
- Blocks form a discriminated union on `type`. Renderers switch on it, and TypeScript fails the build when a new block type has no component.
- Each CMS gets an adapter that implements `ContentAdapter`: fetch, map to the normalized types, and validate before returning.
- Validation is strict by default, so bad CMS data fails loudly in development and CI. Adapters can opt into a lenient mode in production that drops an invalid block and reports it, so one broken section doesn't take a page down.
- Rich text uses a small shared tree (paragraph, heading, list, quote, image, buttons) that both Portable Text and Gutenberg core blocks map to.
- Components in `packages/blocks` import only from `packages/content`. They never import a CMS SDK.

## Consequences

- Adding a CMS means writing one adapter and its mapper tests. No component changes.
- Adding a block touches several places (schema, component, story, CMS schemas, mappers). `docs/adding-a-block.md` will list them.
- Mapping costs some code per CMS, and the normalized model can only express what every CMS can store. CMS-specific features need a field in the shared model first.
- Because both adapters produce the same `Page` type, one contract test can assert that the same content in both CMSs produces deep-equal pages.
- An in-memory adapter over sample data implements the same interface. It backs Storybook and tests today and serves as the reference for the CMS adapters.
