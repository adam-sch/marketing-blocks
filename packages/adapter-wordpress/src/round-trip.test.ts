import { createMemoryAdapter, type ResourceQuery } from '@marketing-blocks/content';
import { acmeContent } from '@marketing-blocks/content/fixtures';
import { describe, expect, it } from 'vitest';
import resourceQueries from './__fixtures__/resource-queries.json' with { type: 'json' };
import recorded from './__fixtures__/wordpress.json' with { type: 'json' };
import { createWordPressAdapter } from './adapter.js';
import { createReplayFetch } from './replay.js';

/*
 * The Acme Cloud sample content, seeded into WordPress by cms/wordpress and
 * read back through this adapter, must match the same content served by the
 * memory adapter. Ids, block keys and upload URLs are WordPress's own, so the
 * comparison ignores ids and keys and compares asset URLs by file name.
 */

/**
 * The file name of an asset URL. WordPress renames uploads with an unknown
 * inner extension (`product-tour.en.vtt` becomes `product-tour.en_.vtt`), so
 * that underscore is dropped.
 */
const fileName = (url: string) => url.slice(url.lastIndexOf('/') + 1).replace(/_(?=\.)/g, '');

const wordpress = createWordPressAdapter({ fetch: createReplayFetch(recorded) });
const memory = createMemoryAdapter(acmeContent);

function comparable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(comparable);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => key !== 'id' && key !== 'key')
        .map(([key, field]) => [
          key,
          key === 'src' && typeof field === 'string' ? fileName(field) : comparable(field),
        ]),
    );
  }
  return value;
}

describe('WordPress round trip', () => {
  it('lists the same pages', async () => {
    expect((await wordpress.getAllPageSlugs()).toSorted()).toEqual(
      (await memory.getAllPageSlugs()).toSorted(),
    );
  });

  it.each(acmeContent.pages.map((page) => [page.slug || '(home)', page.slug]))(
    'maps the %s page',
    async (_, slug) => {
      const page = await wordpress.getPage(slug, { preview: false });
      expect(comparable(page)).toEqual(comparable(await memory.getPage(slug, { preview: false })));
    },
  );

  it('keeps block anchors and gives every block a key', async () => {
    const page = await wordpress.getPage('kitchen-sink', { preview: false });
    expect(page?.blocks.every((block) => block.key.length > 0)).toBe(true);
    expect(new Set(page?.blocks.map((block) => block.key)).size).toBe(page?.blocks.length);
  });

  it('maps the site settings', async () => {
    expect(comparable(await wordpress.getSiteSettings())).toEqual(
      comparable(await memory.getSiteSettings()),
    );
  });

  it('maps the redirects', async () => {
    const bySource = (a: { source: string }, b: { source: string }) =>
      a.source.localeCompare(b.source);
    expect((await wordpress.getRedirects()).toSorted(bySource)).toEqual(
      (await memory.getRedirects()).toSorted(bySource),
    );
  });

  it.each((resourceQueries as ResourceQuery[]).map((query) => [JSON.stringify(query), query]))(
    'finds the same resources for %s',
    async (_, query) => {
      expect(comparable(await wordpress.getResources(query))).toEqual(
        comparable(await memory.getResources(query)),
      );
    },
  );
});
