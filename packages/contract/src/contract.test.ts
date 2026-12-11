import resourceQueries from '@marketing-blocks/adapter-wordpress/fixtures/resource-queries.json' with {
  type: 'json',
};
import type { Resource, ResourceQuery } from '@marketing-blocks/content';
import { acmeContent } from '@marketing-blocks/content/fixtures';
import { describe, expect, it } from 'vitest';
import { adapterNames, adapters } from './adapters.js';
import { comparable } from './comparable.js';

/*
 * The adapter contract. Every adapter must behave the same way for the parts
 * of `ContentAdapter` the site relies on, and serve the same normalized data
 * for the same content. A CMS-specific quirk that leaks past an adapter fails
 * here instead of in a component.
 */

/** Queries with a recorded WordPress response, so every adapter can answer them. */
const queries = resourceQueries as ResourceQuery[];
const pageSlugs = acmeContent.pages.map((page) => page.slug);

const newestFirst = (a: Resource, b: Resource) =>
  b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title);

describe.each(adapterNames)('the %s adapter', (name) => {
  const adapter = adapters[name];

  it('lists every published page, with the home page as the empty slug', async () => {
    expect((await adapter.getAllPageSlugs()).toSorted()).toEqual(pageSlugs.toSorted());
  });

  it('serves the home page at the empty slug only', async () => {
    expect(await adapter.getPage('', { preview: false })).toMatchObject({ slug: '' });
    expect(await adapter.getPage('home', { preview: false })).toBeNull();
  });

  it('returns null for an unknown page', async () => {
    expect(await adapter.getPage('missing', { preview: false })).toBeNull();
  });

  it.each(pageSlugs)('gives every block on "%s" a unique key', async (slug) => {
    const page = await adapter.getPage(slug, { preview: false });
    const keys = page?.blocks.map((block) => block.key) ?? [];
    expect(keys.every((key) => key.length > 0)).toBe(true);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each(queries.map((query) => [JSON.stringify(query), query] as const))(
    'answers resources for %s within the query',
    async (_, query) => {
      const { items, total } = await adapter.getResources(query);
      expect(items.length).toBeLessThanOrEqual(query.pageSize);
      expect(total).toBeGreaterThanOrEqual((query.page - 1) * query.pageSize + items.length);
      for (const item of items) {
        if (query.type) expect(item.type.slug).toBe(query.type);
        if (query.topic) expect(item.topics.map((topic) => topic.slug)).toContain(query.topic);
      }
      expect(items).toEqual(items.toSorted(newestFirst));
    },
  );
});

describe('every adapter serves the same content', () => {
  // The in-memory adapter serves the content as written, so it is the reference.
  const reference = 'memory';
  const others = adapterNames.filter((name) => name !== reference);

  describe.each(others)(`%s matches ${reference}`, (name) => {
    it.each(pageSlugs.map((slug) => [slug || '(home)', slug] as const))(
      'on the %s page',
      async (_, slug) => {
        const page = await adapters[name].getPage(slug, { preview: false });
        const expected = await adapters[reference].getPage(slug, { preview: false });
        expect(comparable(page)).toEqual(comparable(expected));
      },
    );

    it('in site settings', async () => {
      expect(comparable(await adapters[name].getSiteSettings())).toEqual(
        comparable(await adapters[reference].getSiteSettings()),
      );
    });

    it('in redirects', async () => {
      const bySource = (a: { source: string }, b: { source: string }) =>
        a.source.localeCompare(b.source);
      expect((await adapters[name].getRedirects()).toSorted(bySource)).toEqual(
        (await adapters[reference].getRedirects()).toSorted(bySource),
      );
    });

    it.each(queries.map((query) => [JSON.stringify(query), query] as const))(
      'in resources for %s',
      async (_, query) => {
        expect(comparable(await adapters[name].getResources(query))).toEqual(
          comparable(await adapters[reference].getResources(query)),
        );
      },
    );
  });
});
