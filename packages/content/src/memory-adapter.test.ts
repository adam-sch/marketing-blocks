import { describe, expect, it } from 'vitest';
import { acmeContent, homePage, resources } from './fixtures/index.js';
import { createMemoryAdapter } from './memory-adapter.js';
import { ContentValidationError } from './validate.js';

const adapter = createMemoryAdapter(acmeContent);

describe('createMemoryAdapter', () => {
  it('validates content up front', () => {
    expect(() =>
      createMemoryAdapter({
        ...acmeContent,
        pages: [{ ...homePage, blocks: [{ key: 'x', type: 'carousel' }] }],
      } as never),
    ).toThrow(ContentValidationError);
  });

  describe('getPage', () => {
    it('finds pages by slug, with the home page at the empty slug', async () => {
      expect((await adapter.getPage('', { preview: false }))?.id).toBe('page-home');
      expect((await adapter.getPage('pricing', { preview: false }))?.id).toBe('page-pricing');
    });

    it('returns null for unknown slugs', async () => {
      expect(await adapter.getPage('nope', { preview: false })).toBeNull();
    });

    it('returns drafts only in preview', async () => {
      const draft = { ...homePage, title: 'Home (draft)' };
      const withDrafts = createMemoryAdapter({ ...acmeContent, drafts: [draft] });
      expect((await withDrafts.getPage('', { preview: false }))?.title).toBe('Home');
      expect((await withDrafts.getPage('', { preview: true }))?.title).toBe('Home (draft)');
      expect((await withDrafts.getPage('pricing', { preview: true }))?.title).toBe('Pricing');
    });

    it('returns a copy callers cannot use to change the store', async () => {
      const page = await adapter.getPage('', { preview: false });
      if (!page) throw new Error('missing home page');
      page.title = 'Changed';
      page.blocks.length = 0;
      const again = await adapter.getPage('', { preview: false });
      expect(again?.title).toBe('Home');
      expect(again?.blocks.length).toBeGreaterThan(0);
    });
  });

  it('lists every page slug', async () => {
    expect(await adapter.getAllPageSlugs()).toEqual(['', 'pricing', 'resources', 'kitchen-sink']);
  });

  describe('getResources', () => {
    it('sorts newest first and paginates', async () => {
      const first = await adapter.getResources({ page: 1, pageSize: 5 });
      expect(first.total).toBe(resources.length);
      expect(first.items).toHaveLength(5);
      const dates = first.items.map((item) => item.publishedAt);
      expect(dates).toEqual(dates.toSorted().reverse());

      const last = await adapter.getResources({ page: 3, pageSize: 5 });
      expect(last.items).toHaveLength(resources.length - 10);
    });

    it('filters by type and topic together', async () => {
      const result = await adapter.getResources({
        type: 'case-study',
        topic: 'compliance',
        page: 1,
        pageSize: 10,
      });
      expect(result.items.map((item) => item.slug)).toEqual(['fintech-audit-ready-deploys']);
      expect(result.total).toBe(1);
    });

    it('searches title and summary, ignoring case', async () => {
      const result = await adapter.getResources({ search: 'ZERO-TRUST', page: 1, pageSize: 10 });
      expect(result.items.map((item) => item.slug)).toEqual(['zero-trust-networking-guide']);
    });

    it('returns an empty page past the end, with the real total', async () => {
      const result = await adapter.getResources({ page: 99, pageSize: 6 });
      expect(result).toEqual({ items: [], total: resources.length });
    });
  });

  it('returns site settings and redirects', async () => {
    expect((await adapter.getSiteSettings()).siteName).toBe('Acme Cloud');
    expect(await adapter.getRedirects()).toContainEqual({
      source: '/plans',
      destination: '/pricing',
      permanent: true,
    });
  });
});
