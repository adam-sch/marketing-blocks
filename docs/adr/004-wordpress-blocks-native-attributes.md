# 004. WordPress blocks use native attributes, not ACF Blocks

- Status: accepted
- Date: 2026-12-11

## Context

Each normalized block needs a WordPress block an editor can insert, fill in, and rearrange. Two common ways to build one:

- **ACF Blocks**: fields defined in ACF, rendered with a PHP template. Fast to build, and the field UI comes for free. ACF Blocks need ACF PRO, a paid license.
- **Native blocks**: a `block.json` per block with typed attributes, and an editor UI written in JavaScript with `@wordpress/scripts`.

The site is headless. WPGraphQL Content Blocks exposes every registered block in the GraphQL schema with its `block.json` attributes as typed fields, including defaults, and the adapter maps those attributes to the normalized model.

## Decision

- Blocks are native: `cms/wordpress/acme-blocks/blocks/<name>/block.json`, one per normalized block (plus `acme/faq-item`), with attribute names that match the normalized fields one to one. Scalars are typed attributes; nested values (buttons, media, tiers) are `object` or `array` attributes, which WPGraphQL returns as JSON strings.
- The editor UI is one schema-driven form (`src/fields.js`) that each block configures with its field list (`src/blocks.js`), rather than twelve hand-written edit components.
- Blocks save no markup. Their attributes live in the block comment; the Next.js site renders them. FAQ answers and the rich-text block hold core blocks (paragraph, heading, list, quote, image, buttons) as inner blocks, which the adapter maps to the shared rich-text tree.
- ACF (free) is used where it fits without PRO: the resource details field group (`url`, `gated`), exposed by WPGraphQL for ACF. A resource's type and topics are taxonomies, so they get WordPress's own term UI and query support.

## Consequences

- No paid plugin is needed, and the block attributes are part of the GraphQL schema, so a renamed field breaks the adapter's queries loudly rather than returning nothing.
- The editor shows forms, not a styled preview. A visual preview comes from the site itself through draft mode.
- Adding a block means writing its `block.json` and field list as well as the GraphQL fragment and mapper. `docs/adding-a-block.md` lists the steps.
