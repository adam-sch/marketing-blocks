import type { ResourceListBlock } from './schemas/blocks.js';
import type { ResourceQuery } from './schemas/site.js';

/**
 * The shape Next.js hands a page as `searchParams` (after `await`), and the
 * shape a resource list keeps its state in. Keeping state in the URL means
 * filters work with plain links and GET forms, no client JavaScript needed.
 */
export type SearchParams = Record<string, string | string[] | undefined>;

/** Query-string names for each part of the resource query. */
export const resourceParamNames = {
  type: 'type',
  topic: 'topic',
  search: 'q',
  page: 'page',
} as const;

export const MAX_SEARCH_LENGTH = 100;

type ResourceListConfig = Pick<ResourceListBlock, 'filters' | 'pageSize' | 'showSearch'>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function allowed(value: string | undefined, options: { slug: string }[]): string | undefined {
  return value !== undefined && options.some((option) => option.slug === value) ? value : undefined;
}

/**
 * Reads a resource query from URL search params. Anything unexpected (an
 * unknown topic, a negative page, a 5,000-character search) falls back to a
 * safe default instead of throwing, because URLs are user input.
 */
export function parseResourceQuery(
  searchParams: SearchParams,
  config: ResourceListConfig,
): ResourceQuery {
  const query: ResourceQuery = { page: 1, pageSize: config.pageSize };

  const type = allowed(first(searchParams[resourceParamNames.type]), config.filters.types);
  if (type) query.type = type;

  const topic = allowed(first(searchParams[resourceParamNames.topic]), config.filters.topics);
  if (topic) query.topic = topic;

  if (config.showSearch) {
    const search = first(searchParams[resourceParamNames.search])
      ?.replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_SEARCH_LENGTH)
      .trim();
    if (search) query.search = search;
  }

  const page = first(searchParams[resourceParamNames.page]);
  if (page && /^\d{1,6}$/.test(page)) {
    query.page = Math.max(1, Number.parseInt(page, 10));
  }

  return query;
}

/**
 * Turns a query back into URL search params, leaving out defaults so URLs
 * stay short and canonical: `?type=webinar&page=2`, never `?page=1&q=`.
 */
export function resourceQueryToSearchParams(
  query: Partial<Omit<ResourceQuery, 'pageSize'>>,
): URLSearchParams {
  const params = new URLSearchParams();
  if (query.type) params.set(resourceParamNames.type, query.type);
  if (query.topic) params.set(resourceParamNames.topic, query.topic);
  if (query.search) params.set(resourceParamNames.search, query.search);
  if (query.page && query.page > 1) params.set(resourceParamNames.page, String(query.page));
  return params;
}

/** Builds a link to `pathname` with the given query, such as `/resources?topic=security`. */
export function resourceQueryHref(
  pathname: string,
  query: Partial<Omit<ResourceQuery, 'pageSize'>>,
): string {
  const search = resourceQueryToSearchParams(query).toString();
  return search ? `${pathname}?${search}` : pathname;
}

export interface Pagination {
  page: number;
  totalPages: number;
  /** 1-based index of the first item on this page, or 0 when there are none. */
  from: number;
  /** 1-based index of the last item on this page, or 0 when there are none. */
  to: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export function getPagination(total: number, page: number, pageSize: number): Pagination {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  const inRange = total > 0 && start < total;
  return {
    page,
    totalPages,
    from: inRange ? start + 1 : 0,
    to: inRange ? Math.min(start + pageSize, total) : 0,
    hasPrevious: page > 1,
    hasNext: page < totalPages,
  };
}
