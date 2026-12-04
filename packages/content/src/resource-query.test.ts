import { describe, expect, it } from 'vitest';
import { resourceListBlock } from './fixtures/blocks.js';
import {
  getPagination,
  MAX_SEARCH_LENGTH,
  parseResourceQuery,
  resourceQueryHref,
  resourceQueryToSearchParams,
} from './resource-query.js';

const config = resourceListBlock; // pageSize 6, search on

describe('parseResourceQuery', () => {
  it('defaults to page 1 with no filters', () => {
    expect(parseResourceQuery({}, config)).toEqual({ page: 1, pageSize: 6 });
  });

  it('reads type, topic, search, and page', () => {
    expect(
      parseResourceQuery({ type: 'webinar', topic: 'security', q: 'incident', page: '2' }, config),
    ).toEqual({ type: 'webinar', topic: 'security', search: 'incident', page: 2, pageSize: 6 });
  });

  it('ignores filter values the block does not offer', () => {
    expect(parseResourceQuery({ type: 'podcast', topic: '../etc' }, config)).toEqual({
      page: 1,
      pageSize: 6,
    });
  });

  it('takes the first value when a param repeats', () => {
    expect(parseResourceQuery({ type: ['guide', 'ebook'] }, config).type).toBe('guide');
  });

  it.each([
    ['0', 1],
    ['-3', 1],
    ['abc', 1],
    ['2.5', 1],
    ['', 1],
    ['9999999', 1],
    ['3', 3],
  ])('reads page %j as %i', (page, expected) => {
    expect(parseResourceQuery({ page }, config).page).toBe(expected);
  });

  it('normalizes whitespace in search and caps its length', () => {
    expect(parseResourceQuery({ q: '  zero   trust ' }, config).search).toBe('zero trust');
    expect(parseResourceQuery({ q: '   ' }, config).search).toBeUndefined();
    const long = parseResourceQuery({ q: 'x'.repeat(500) }, config).search;
    expect(long).toHaveLength(MAX_SEARCH_LENGTH);
  });

  it('ignores search when the block hides the search box', () => {
    expect(parseResourceQuery({ q: 'cost' }, { ...config, showSearch: false }).search).toBe(
      undefined,
    );
  });
});

describe('resourceQueryToSearchParams', () => {
  it('omits defaults and empty values', () => {
    expect(resourceQueryToSearchParams({ page: 1 }).toString()).toBe('');
    expect(resourceQueryToSearchParams({ search: '', type: undefined }).toString()).toBe('');
  });

  it('writes params in a stable order', () => {
    expect(
      resourceQueryToSearchParams({
        page: 3,
        search: 'zero trust',
        topic: 'security',
        type: 'guide',
      }).toString(),
    ).toBe('type=guide&topic=security&q=zero+trust&page=3');
  });

  it('round-trips through parseResourceQuery', () => {
    const query = { type: 'guide', topic: 'security', search: 'zero trust', page: 2, pageSize: 6 };
    const params = Object.fromEntries(resourceQueryToSearchParams(query));
    expect(parseResourceQuery(params, config)).toEqual(query);
  });
});

describe('resourceQueryHref', () => {
  it('builds a link with or without a query string', () => {
    expect(resourceQueryHref('/resources', {})).toBe('/resources');
    expect(resourceQueryHref('/resources', { topic: 'compliance', page: 2 })).toBe(
      '/resources?topic=compliance&page=2',
    );
  });
});

describe('getPagination', () => {
  it('describes the first page', () => {
    expect(getPagination(14, 1, 6)).toEqual({
      page: 1,
      totalPages: 3,
      from: 1,
      to: 6,
      hasPrevious: false,
      hasNext: true,
    });
  });

  it('describes a partial last page', () => {
    expect(getPagination(14, 3, 6)).toMatchObject({ from: 13, to: 14, hasNext: false });
  });

  it('handles no results', () => {
    expect(getPagination(0, 1, 6)).toEqual({
      page: 1,
      totalPages: 1,
      from: 0,
      to: 0,
      hasPrevious: false,
      hasNext: false,
    });
  });

  it('handles a page past the end', () => {
    expect(getPagination(4, 5, 6)).toMatchObject({
      from: 0,
      to: 0,
      hasPrevious: true,
      hasNext: false,
    });
  });
});
