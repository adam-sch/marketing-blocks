import { ContentValidationError, type InvalidBlock } from '@marketing-blocks/content';
import { describe, expect, it, vi } from 'vitest';
import recorded from './__fixtures__/wordpress.json' with { type: 'json' };
import { createWordPressAdapter, WORDPRESS_CACHE_TAG, type WordPressFetch } from './adapter.js';
import { createReplayFetch } from './replay.js';
import type { PageQueryResult, WpEditorBlock } from './types.js';

const replay = createReplayFetch(recorded);
const adapter = createWordPressAdapter({ fetch: replay });

/** A fetch that serves one page built from `blocks`. */
function pageFetch(blocks: WpEditorBlock[]): WordPressFetch {
  const result: PageQueryResult = {
    page: {
      databaseId: 7,
      uri: '/test/',
      isFrontPage: false,
      rawTitle: 'Test',
      acmeSeo: null,
      editorBlocks: blocks,
    },
    acmeResourceTypes: { nodes: [{ slug: 'guide', name: 'Guide' }] },
    acmeTopics: { nodes: [] },
  };
  return async <Result>() => structuredClone(result) as Result;
}

const block = (
  name: string,
  clientId: string,
  attributes: WpEditorBlock['attributes'] = {},
  parentClientId: string | null = null,
): WpEditorBlock => ({ name, clientId, parentClientId, attributes });

describe('getPage', () => {
  it('serves the front page at the empty slug', async () => {
    expect(await adapter.getPage('', { preview: false })).toMatchObject({
      slug: '',
      title: 'Home',
    });
  });

  it("doesn't serve the front page at its own slug, so it has one URL", async () => {
    expect(await adapter.getPage('home', { preview: false })).toBeNull();
  });

  it('returns null for an unknown slug', async () => {
    expect(await adapter.getPage('missing', { preview: false })).toBeNull();
  });

  it('asks for the page by URI, with preview and cache tags', async () => {
    const fetch = vi.fn(replay);
    await createWordPressAdapter({ fetch: fetch as WordPressFetch }).getPage('pricing', {
      preview: false,
    });
    expect(fetch).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: { uri: '/pricing/', asPreview: false },
        preview: false,
        tags: [WORDPRESS_CACHE_TAG, 'wordpress:page'],
      }),
    );
  });

  it('groups core blocks placed directly on the page into rich text', async () => {
    const page = await createWordPressAdapter({
      fetch: pageFetch([
        block('core/heading', 'a', { content: 'Title', level: 1 }),
        block('core/paragraph', 'b', { content: '' }),
        block('core/paragraph', 'c', { content: 'Hello <em>there</em>' }),
        block('acme/cta', 'd', {
          heading: 'Go',
          buttons: '[{"label":"Start","href":"/start"}]',
          background: 'band',
        }),
        block('core/spacer', 'e'),
        block('core/paragraph', 'f', { content: 'After' }),
      ]),
    }).getPage('test', { preview: false });

    expect(page?.blocks).toEqual([
      {
        key: 'a',
        type: 'richText',
        content: [
          // h1 belongs to the page title, so it becomes h2.
          { type: 'heading', level: 2, children: [{ type: 'text', text: 'Title' }] },
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: 'Hello ' },
              { type: 'text', text: 'there', marks: ['italic'] },
            ],
          },
        ],
      },
      {
        key: 'd',
        type: 'cta',
        heading: 'Go',
        buttons: [{ label: 'Start', href: '/start' }],
        background: 'band',
      },
      {
        key: 'f',
        type: 'richText',
        content: [{ type: 'paragraph', children: [{ type: 'text', text: 'After' }] }],
      },
    ]);
  });

  it('rebuilds nested lists, quotes, images and buttons from the flat list', async () => {
    const page = await createWordPressAdapter({
      fetch: pageFetch([
        block('acme/rich-text', 'rt', { anchor: 'notes' }),
        block('core/list', 'l1', { ordered: true }, 'rt'),
        block(
          'core/list-item',
          'i1',
          { content: 'One\n<ul class="wp-block-list"><li>Two</li></ul>' },
          'l1',
        ),
        block('core/list', 'l2', { ordered: false }, 'i1'),
        block('core/list-item', 'i2', { content: 'Two' }, 'l2'),
        block('core/quote', 'q', { citation: 'Ada &amp; co' }, 'rt'),
        block('core/paragraph', 'qp', { content: 'Quoted' }, 'q'),
        {
          ...block(
            'core/image',
            'img',
            { url: '/a.png', alt: 'A', caption: '<em>Cap</em>', width: null },
            'rt',
          ),
          mediaDetails: { width: 40, height: 30 },
        },
        block('core/buttons', 'bs', {}, 'rt'),
        block('core/button', 'b1', { text: 'Read <strong>more</strong>', url: '/more' }, 'bs'),
        block('core/paragraph', 'orphan', { content: 'Lost' }, 'nowhere'),
      ]),
    }).getPage('test', { preview: false });

    expect(page?.blocks).toEqual([
      {
        key: 'rt',
        type: 'richText',
        anchor: 'notes',
        content: [
          {
            type: 'list',
            ordered: true,
            items: [
              {
                children: [{ type: 'text', text: 'One' }],
                sublist: {
                  type: 'list',
                  ordered: false,
                  items: [{ children: [{ type: 'text', text: 'Two' }] }],
                },
              },
            ],
          },
          {
            type: 'quote',
            children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Quoted' }] }],
            citation: 'Ada & co',
          },
          {
            type: 'image',
            image: { src: '/a.png', alt: 'A', width: 40, height: 30 },
            caption: 'Cap',
          },
          { type: 'buttons', buttons: [{ label: 'Read more', href: '/more' }] },
        ],
      },
    ]);
  });

  it('labels resource list filters from the terms and drops image ids', async () => {
    const page = await createWordPressAdapter({
      fetch: pageFetch([
        block('acme/resource-list', 'r', {
          filterTypes: '["guide"]',
          filterTopics: '[]',
          pageSize: 6,
        }),
        block('acme/quote', 'q', {
          quote: 'Nice',
          name: 'Sam',
          avatar: '{"id":3,"src":"/sam.png","alt":"","width":10,"height":10}',
          role: '',
        }),
      ]),
    }).getPage('test', { preview: false });

    expect(page?.blocks).toEqual([
      {
        key: 'r',
        type: 'resourceList',
        filters: { types: [{ slug: 'guide', label: 'Guide' }], topics: [] },
        showSearch: true,
        pageSize: 6,
      },
      {
        key: 'q',
        type: 'quote',
        quote: 'Nice',
        name: 'Sam',
        avatar: { src: '/sam.png', alt: '', width: 10, height: 10 },
      },
    ]);
  });

  it('throws on an invalid block by default', async () => {
    const fetch = pageFetch([block('acme/hero', 'h', { variant: 'split' })]);
    await expect(
      createWordPressAdapter({ fetch }).getPage('test', { preview: false }),
    ).rejects.toThrow(ContentValidationError);
  });

  it('drops and reports invalid and unknown blocks when not strict', async () => {
    const invalid: InvalidBlock[] = [];
    const page = await createWordPressAdapter({
      fetch: pageFetch([
        block('acme/hero', 'h', { variant: 'split' }),
        block('acme/carousel', 'c'),
        block('acme/form-embed', 'f', { provider: 'hubspot', formId: 'abc' }),
      ]),
      strict: false,
      onInvalidBlock: (entry) => invalid.push(entry),
    }).getPage('test', { preview: false });

    expect(page?.blocks.map((entry) => entry.type)).toEqual(['formEmbed']);
    expect(invalid.map((entry) => [entry.index, entry.type])).toEqual([
      [0, 'hero'],
      [1, 'carousel'],
    ]);
    expect(invalid[0]?.error.message).toContain('[wordpress]');
  });
});

describe('getResources', () => {
  it('passes the query through, with nulls for missing filters', async () => {
    const fetch = vi.fn(replay);
    await createWordPressAdapter({ fetch: fetch as WordPressFetch }).getResources({
      page: 1,
      pageSize: 2,
      type: 'guide',
    });
    expect(fetch).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: { type: 'guide', topic: null, search: null, page: 1, pageSize: 2 },
        tags: [WORDPRESS_CACHE_TAG, 'wordpress:resource'],
      }),
    );
  });

  it('keeps topics in the order they were assigned', async () => {
    const { items } = await adapter.getResources({ page: 1, pageSize: 100 });
    const retail = items.find((item) => item.slug === 'retail-platform-migration');
    expect(retail?.topics.map((topic) => topic.slug)).toEqual([
      'platform-engineering',
      'cost-optimization',
    ]);
  });
});
