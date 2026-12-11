import { createDatasetFetch, createSanityAdapter } from '@marketing-blocks/adapter-sanity';
import { createMemoryAdapter, type Image, type ResourceQuery } from '@marketing-blocks/content';
import { acmeContent } from '@marketing-blocks/content/fixtures';
import { describe, expect, it } from 'vitest';
import { type SeedDocument, toSanityDocuments } from './to-documents.js';

/*
 * The seed's round trip: write the sample content as Sanity documents, read
 * it back through the Sanity adapter's real GROQ queries (run locally with
 * groq-js), and compare with the in-memory adapter over the same content.
 * If any schema field, query projection, or mapper drifts, a page differs.
 *
 * Asset documents here keep the fixture URLs, so image `src` values match;
 * a real upload replaces them with Sanity CDN URLs.
 */

const assetDocs = new Map<string, SeedDocument>();
const assetId = (kind: 'image' | 'file', src: string) =>
  `${kind}-${src.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}`;

const documents = toSanityDocuments(acmeContent, {
  assets: {
    image: (image: Image) => {
      const id = assetId('image', image.src);
      assetDocs.set(id, {
        _id: id,
        _type: 'sanity.imageAsset',
        url: image.src,
        metadata: { dimensions: { width: image.width, height: image.height } },
      });
      return id;
    },
    file: (src: string) => {
      const id = assetId('file', src);
      assetDocs.set(id, { _id: id, _type: 'sanity.fileAsset', url: src });
      return id;
    },
  },
});

const sanity = createSanityAdapter({
  fetch: createDatasetFetch([...documents, ...assetDocs.values()]),
});
const memory = createMemoryAdapter(acmeContent);

describe('sample content round trip through Sanity', () => {
  it('serves every page slug', async () => {
    expect((await sanity.getAllPageSlugs()).toSorted()).toEqual(
      (await memory.getAllPageSlugs()).toSorted(),
    );
  });

  it.each(acmeContent.pages.map((page) => [page.slug || '(home)', page.slug] as const))(
    'serves the %s page unchanged',
    async (_name, slug) => {
      const fromSanity = await sanity.getPage(slug, { preview: false });
      const fromMemory = await memory.getPage(slug, { preview: false });
      expect(fromSanity).toStrictEqual(fromMemory);
    },
  );

  it('serves the same site settings', async () => {
    expect(await sanity.getSiteSettings()).toStrictEqual(await memory.getSiteSettings());
  });

  it('serves the same redirects', async () => {
    const bySource = (a: { source: string }, b: { source: string }) =>
      a.source.localeCompare(b.source);
    expect((await sanity.getRedirects()).toSorted(bySource)).toStrictEqual(
      (await memory.getRedirects()).toSorted(bySource),
    );
  });

  const queries: [string, ResourceQuery][] = [
    ['the first page', { page: 1, pageSize: 6 }],
    ['the second page', { page: 2, pageSize: 6 }],
    ['one type', { page: 1, pageSize: 6, type: 'guide' }],
    ['one topic', { page: 1, pageSize: 6, topic: 'security' }],
    [
      'a type and a topic',
      { page: 1, pageSize: 6, type: 'case-study', topic: 'cost-optimization' },
    ],
    ['a whole-word search', { page: 1, pageSize: 6, search: 'platform' }],
    ['a page past the end', { page: 9, pageSize: 6 }],
  ];

  it.each(queries)('returns the same resources for %s', async (_name, query) => {
    expect(await sanity.getResources(query)).toStrictEqual(await memory.getResources(query));
  });
});

describe('seed documents', () => {
  it('give every array item a unique _key', () => {
    const problems: string[] = [];
    const walk = (value: unknown, path: string) => {
      if (Array.isArray(value)) {
        const keys = new Set<string>();
        value.forEach((item, index) => {
          if (item && typeof item === 'object' && !Array.isArray(item)) {
            const key = (item as { _key?: unknown })._key;
            if (typeof key !== 'string') problems.push(`${path}[${index}] has no _key`);
            else if (keys.has(key)) problems.push(`${path}[${index}] repeats _key ${key}`);
            else keys.add(key);
          }
          walk(item, `${path}[${index}]`);
        });
      } else if (value && typeof value === 'object') {
        for (const [field, child] of Object.entries(value)) walk(child, `${path}.${field}`);
      }
    };
    for (const document of documents) walk(document, document._id);
    expect(problems).toEqual([]);
  });

  it('turn links to seeded pages into references', () => {
    const navigation = documents.find((doc) => doc._type === 'navigation');
    expect(JSON.stringify(navigation)).toContain(
      '"page":{"_type":"reference","_ref":"page-pricing"}',
    );
  });
});
