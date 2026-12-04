import {
  filterResources,
  parseResourceQuery,
  type ResourceListBlock,
  type ResourceResults,
  type SearchParams,
} from '@marketing-blocks/content';
import { resources } from '@marketing-blocks/content/fixtures';

/**
 * What the page would fetch on the server for these search params, computed
 * synchronously from the sample resources so stories render in one pass.
 */
export function sampleResourceResults(
  block: ResourceListBlock,
  searchParams: SearchParams,
): ResourceResults {
  const query = parseResourceQuery(searchParams, block);
  const matches = filterResources(resources, query);
  const start = (query.page - 1) * query.pageSize;
  return { items: matches.slice(start, start + query.pageSize), total: matches.length };
}
