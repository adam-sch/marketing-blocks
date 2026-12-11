import { ContentValidationError, type InvalidBlock } from '@marketing-blocks/content';
import { describe, expect, it, vi } from 'vitest';
import { dataset } from './__fixtures__/dataset.js';
import {
  createSanityAdapter,
  SANITY_CACHE_TAG,
  type SanityFetch,
  searchPatterns,
} from './adapter.js';
import { createDatasetFetch } from './dataset-fetch.js';

const datasetFetch = createDatasetFetch(dataset);
const adapter = createSanityAdapter({ fetch: datasetFetch });

describe('getPage', () => {
  it('serves the home page picked in Site settings at the empty slug', async () => {
    const page = await adapter.getPage('', { preview: false });
    expect(page).toMatchObject({ id: 'page-home', slug: '', title: 'Home' });
  });

  it("doesn't serve the home page at its own slug, so it has one URL", async () => {
    expect(await adapter.getPage('home', { preview: false })).toBeNull();
  });

  it('returns null for an unknown slug', async () => {
    expect(await adapter.getPage('nope', { preview: false })).toBeNull();
  });

  it('maps links, cropped images, and video', async () => {
    const page = await adapter.getPage('', { preview: false });
    const [hero, logos, video, cta] = page?.blocks ?? [];

    expect(hero).toEqual({
      key: 'hero',
      type: 'hero',
      heading: 'Ship faster',
      variant: 'split',
      primaryCta: { label: 'See pricing', href: '/pricing' },
      secondaryCta: { label: 'Book a demo', href: '/demo' },
      media: {
        kind: 'image',
        src: 'https://cdn.sanity.io/images/p/production/hero-1200x900.png?rect=300,0,600,450',
        alt: 'Dashboard',
        width: 600,
        height: 450,
        blurDataUrl: 'data:image/png;base64,AAAA',
      },
    });
    expect(logos).toMatchObject({
      type: 'logoWall',
      marquee: true,
      logos: [{ alt: 'Acme Freight' }],
    });
    expect(video).toEqual({
      key: 'video',
      type: 'media',
      media: {
        kind: 'video',
        src: 'https://cdn.sanity.io/files/p/production/tour.mp4',
        title: 'Product tour',
        width: 1280,
        height: 720,
        captions: [
          {
            src: 'https://cdn.sanity.io/files/p/production/tour.vtt',
            srcLang: 'en',
            label: 'English',
          },
        ],
      },
    });
    expect(cta).toMatchObject({
      buttons: [
        { label: 'Home', href: '/' },
        { label: 'Sales', href: 'mailto:sales@acme-cloud.example' },
      ],
    });
  });

  it('keeps only an explicit noIndex', async () => {
    expect((await adapter.getPage('', { preview: false }))?.seo).toEqual({ title: 'Acme Cloud' });
    expect((await adapter.getPage('pricing', { preview: false }))?.seo).toEqual({ noIndex: true });
  });

  it('maps pricing tiers and FAQ rich text', async () => {
    const page = await adapter.getPage('pricing', { preview: false });
    const [pricing, faq] = page?.blocks ?? [];
    expect(pricing).toMatchObject({
      anchor: 'plans',
      tiers: [
        { name: 'Team', price: { kind: 'fixed', monthly: 25, annual: 20 }, highlighted: true },
        {
          name: 'Enterprise',
          price: { kind: 'custom', label: 'Custom' },
          features: [],
          highlighted: false,
        },
      ],
    });
    expect(faq).toMatchObject({
      items: [
        {
          question: 'Can I change plans?',
          answer: [
            {
              type: 'paragraph',
              children: [
                { type: 'text', text: 'Yes. ' },
                {
                  type: 'link',
                  href: '/contact-sales',
                  children: [
                    { type: 'text', text: 'Ask', marks: ['bold'] },
                    { type: 'text', text: ' sales' },
                  ],
                },
                { type: 'text', text: '.' },
              ],
            },
          ],
        },
      ],
    });
  });

  it('resolves resource list filters from referenced terms', async () => {
    const page = await adapter.getPage('resources', { preview: false });
    expect(page?.blocks[0]).toMatchObject({
      filters: {
        types: [
          { slug: 'guide', label: 'Guide' },
          { slug: 'webinar', label: 'Webinar' },
        ],
        topics: [{ slug: 'security', label: 'Security' }],
      },
      showSearch: true,
      pageSize: 2,
    });
  });

  it('reads drafts only in preview', async () => {
    expect((await adapter.getPage('pricing', { preview: false }))?.title).toBe('Pricing');
    expect((await adapter.getPage('pricing', { preview: true }))?.title).toBe('Pricing (draft)');
  });

  it('throws on an invalid block by default', async () => {
    await expect(adapter.getPage('broken', { preview: false })).rejects.toThrow(
      ContentValidationError,
    );
  });

  it('drops and reports an invalid block when not strict', async () => {
    const invalid: InvalidBlock[] = [];
    const lenient = createSanityAdapter({
      fetch: datasetFetch,
      strict: false,
      onInvalidBlock: (block) => invalid.push(block),
    });
    const page = await lenient.getPage('broken', { preview: false });
    expect(page?.blocks).toEqual([]);
    expect(invalid).toMatchObject([{ index: 0, type: 'hero' }]);
    expect(invalid[0]?.error.message).toContain('[sanity]');
  });
});

describe('getAllPageSlugs', () => {
  it('lists every page, with the home page as the empty slug', async () => {
    expect((await adapter.getAllPageSlugs()).toSorted()).toEqual(
      ['', 'broken', 'pricing', 'resources'].toSorted(),
    );
  });
});

describe('getResources', () => {
  const query = { page: 1, pageSize: 10 };

  it('returns resources newest first, then by title', async () => {
    const { items, total } = await adapter.getResources(query);
    expect(items.map((item) => item.slug)).toEqual(['access-reviews', 'cloud-spend', 'zero-trust']);
    expect(total).toBe(3);
  });

  it('paginates and reports the total across pages', async () => {
    const page2 = await adapter.getResources({ page: 2, pageSize: 2 });
    expect(page2.items.map((item) => item.slug)).toEqual(['zero-trust']);
    expect(page2.total).toBe(3);
  });

  it('filters by type and topic', async () => {
    const guides = await adapter.getResources({ ...query, type: 'guide' });
    expect(guides.items.map((item) => item.slug)).toEqual(['access-reviews', 'zero-trust']);
    const cost = await adapter.getResources({ ...query, topic: 'cost' });
    expect(cost.items.map((item) => item.slug)).toEqual(['cloud-spend']);
  });

  it('searches titles and summaries by word prefix', async () => {
    const result = await adapter.getResources({ ...query, search: 'spread' });
    expect(result.items.map((item) => item.slug)).toEqual(['access-reviews']);
    const none = await adapter.getResources({ ...query, search: 'kubernetes' });
    expect(none).toEqual({ items: [], total: 0 });
  });

  it('maps the full resource shape', async () => {
    const { items } = await adapter.getResources({ ...query, type: 'webinar' });
    expect(items[0]).toEqual({
      id: 'resource-2',
      slug: 'cloud-spend',
      title: 'Cutting cloud spend',
      summary: 'Budgets, alerts, and right-sizing.',
      type: { slug: 'webinar', label: 'Webinar' },
      topics: [{ slug: 'cost', label: 'Cost' }],
      publishedAt: '2026-10-14',
      href: '/resources/cloud-spend',
      image: {
        src: 'https://cdn.sanity.io/images/p/production/hero-1200x900.png',
        alt: '',
        width: 1200,
        height: 900,
        blurDataUrl: 'data:image/png;base64,AAAA',
      },
      gated: true,
    });
  });
});

describe('getSiteSettings', () => {
  it('joins Site settings and Navigation', async () => {
    expect(await adapter.getSiteSettings()).toEqual({
      siteName: 'Acme Cloud',
      siteUrl: 'https://acme-cloud.example',
      defaultSeo: { title: 'Acme Cloud', description: 'Sample site.' },
      navigation: {
        primary: [
          {
            label: 'Platform',
            href: '/platform',
            children: [{ label: 'Pricing', href: '/pricing', description: 'Plans and prices' }],
          },
          { label: 'Home', href: '/' },
        ],
        cta: { label: 'Start free', href: '/signup' },
      },
      footer: {
        columns: [{ heading: 'Product', links: [{ label: 'Pricing', href: '/pricing' }] }],
        legal: '© 2026 Acme Cloud. A fictional company.',
      },
    });
  });
});

describe('getRedirects', () => {
  it('returns complete redirects sorted by source, temporary unless marked permanent', async () => {
    expect(await adapter.getRedirects()).toEqual([
      { source: '/learn', destination: '/resources', permanent: false },
      { source: '/plans', destination: '/pricing', permanent: true },
    ]);
  });
});

describe('fetch requests', () => {
  it('tag every request and pass preview through', async () => {
    const fetch = vi.fn(datasetFetch) as unknown as SanityFetch & ReturnType<typeof vi.fn>;
    const spied = createSanityAdapter({ fetch });
    await spied.getPage('pricing', { preview: true });
    await spied.getRedirects();
    expect(fetch.mock.calls.map(([request]) => [request.preview, request.tags])).toEqual([
      [true, [SANITY_CACHE_TAG, 'sanity:page']],
      [false, [SANITY_CACHE_TAG, 'sanity:redirect']],
    ]);
  });
});

describe('searchPatterns', () => {
  it.each([
    ['obs', ['obs*']],
    ['  zero-trust   guide ', ['zero*', 'trust*', 'guide*']],
    ['"*" ()', null],
    [undefined, null],
  ])('turns %j into %j', (input, expected) => {
    expect(searchPatterns(input)).toEqual(expected);
  });
});
