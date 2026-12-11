/*
 * Records WPGraphQL responses from a local WordPress (cms/wordpress, seeded)
 * into src/__fixtures__/wordpress.json. It drives the real adapter, so the
 * file holds exactly the requests the adapter makes; the tests replay them
 * without WordPress.
 *
 *   pnpm --filter @marketing-blocks/wordpress start
 *   pnpm --filter @marketing-blocks/wordpress seed
 *   pnpm --filter @marketing-blocks/adapter-wordpress record
 *
 * It runs the built adapter, so `record` builds first.
 */
import { writeFileSync } from 'node:fs';
import type { ResourceQuery } from '@marketing-blocks/content';
import { createGraphqlFetch, createWordPressAdapter, requestKey } from '../dist/index.js';
import resourceQueries from '../src/__fixtures__/resource-queries.json' with { type: 'json' };

const endpoint = process.env.WORDPRESS_GRAPHQL_URL ?? 'http://localhost:8888/graphql';
const output = new URL('../src/__fixtures__/wordpress.json', import.meta.url);
const graphql = createGraphqlFetch({ endpoint });
const recorded: Record<string, unknown> = {};

const adapter = createWordPressAdapter({
  fetch: async (request) => {
    const data = await graphql(request);
    recorded[requestKey(request)] = data;
    return data as never;
  },
});

const slugs = await adapter.getAllPageSlugs();
for (const slug of [...slugs, 'home', 'missing']) {
  await adapter.getPage(slug, { preview: false });
}
await adapter.getSiteSettings();
await adapter.getRedirects();
for (const query of resourceQueries as ResourceQuery[]) await adapter.getResources(query);

// Uploads are served from the local WordPress host. The fixtures use a fixed
// origin so re-recording elsewhere doesn't churn the file.
const origin = new URL(endpoint).origin;
const json = JSON.stringify(recorded, null, 2)
  .replaceAll(origin.replaceAll('/', '\\/'), 'https:\\/\\/wp.example.com')
  .replaceAll(origin, 'https://wp.example.com');
writeFileSync(output, `${json}\n`);
process.stdout.write(`Recorded ${Object.keys(recorded).length} responses to ${output.pathname}\n`);
