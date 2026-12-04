import type { ContentAdapter } from './adapter.js';
import { parseResourceQuery, type SearchParams } from './resource-query.js';
import type { Block } from './schemas/blocks.js';
import type { ResourceResults } from './schemas/site.js';

/** Results for each resource list on a page, keyed by block key. */
export type ResourceResultsByBlock = Record<string, ResourceResults>;

/**
 * Fetches results for every resource list block on a page, in parallel,
 * using the filter state in `searchParams`. A page calls this once on the
 * server and hands the map to the block renderer.
 */
export async function loadResourceLists(
  blocks: Block[],
  adapter: Pick<ContentAdapter, 'getResources'>,
  searchParams: SearchParams,
): Promise<ResourceResultsByBlock> {
  const lists = blocks.filter((block) => block.type === 'resourceList');
  const entries = await Promise.all(
    lists.map(
      async (block) =>
        [block.key, await adapter.getResources(parseResourceQuery(searchParams, block))] as const,
    ),
  );
  return Object.fromEntries(entries);
}
