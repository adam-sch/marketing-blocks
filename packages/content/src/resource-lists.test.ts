import { describe, expect, it, vi } from 'vitest';
import type { ContentAdapter } from './adapter.js';
import { heroSplit, resourceListBlock } from './fixtures/blocks.js';
import { loadResourceLists } from './resource-lists.js';

describe('loadResourceLists', () => {
  it('queries each resource list with its own parsed query', async () => {
    const getResources = vi.fn<ContentAdapter['getResources']>(async () => ({
      items: [],
      total: 0,
    }));
    const second = { ...resourceListBlock, key: 'second', pageSize: 3, showSearch: false };

    const results = await loadResourceLists(
      [heroSplit, resourceListBlock, second],
      { getResources },
      { type: 'webinar', q: 'cost', page: '2' },
    );

    expect(Object.keys(results)).toEqual([resourceListBlock.key, 'second']);
    expect(getResources).toHaveBeenCalledWith({
      type: 'webinar',
      search: 'cost',
      page: 2,
      pageSize: 6,
    });
    expect(getResources).toHaveBeenCalledWith({ type: 'webinar', page: 2, pageSize: 3 });
  });

  it('does nothing on pages without a resource list', async () => {
    const getResources = vi.fn<ContentAdapter['getResources']>();
    expect(await loadResourceLists([heroSplit], { getResources }, {})).toEqual({});
    expect(getResources).not.toHaveBeenCalled();
  });
});
