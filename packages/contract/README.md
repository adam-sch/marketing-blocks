# @marketing-blocks/contract

The adapter contract: every CMS adapter must serve the Acme Cloud sample content the same way. A CMS quirk that leaks past an adapter fails here, not in a component.

```bash
pnpm --filter @marketing-blocks/contract test
```

## The adapters under test

| Adapter     | Data                                                                                                                                                            |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `memory`    | The sample content as written. It is the reference.                                                                                                             |
| `sanity`    | The Sanity seed's documents (`@marketing-blocks/sanity-studio/seed`), read through the adapter's real GROQ queries, run locally with groq-js.                   |
| `wordpress` | Responses recorded from WordPress seeded with the same content (see [`adapter-wordpress`](../adapter-wordpress/README.md#tests)), replayed through the adapter. |

None of them needs a network or an account, so the contract runs in CI.

## What it checks

For each adapter:

- `getAllPageSlugs` lists every page, with the home page as `''`.
- The home page is served at `''` only, not at its own CMS slug, and an unknown slug returns `null`.
- Every block on every page has a unique, non-empty key.
- Resource results respect the query: page size, a total that covers the page, the type and topic filters, and newest-first order.

Across adapters, Sanity and WordPress must deep-equal the in-memory adapter on every page, the site settings, the redirects, and every recorded resource query. The comparison ignores what legitimately differs between CMSs: document ids, block keys (Sanity `_key`, Gutenberg `clientId`), and asset hosts, so asset URLs are compared by file name.

## Adding to it

- A new block: add it to the sample content's kitchen-sink page, then reseed WordPress and re-record its fixtures. The Sanity side follows the seed automatically. See [adding a block](../../docs/adding-a-block.md).
- A new resource query: add it to `packages/adapter-wordpress/src/__fixtures__/resource-queries.json` and re-record. Every adapter then answers it here.
