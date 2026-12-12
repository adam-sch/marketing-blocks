import type { SanityDocument } from '../dataset-fetch.js';

/*
 * A small Sanity dataset, shaped like a real export, for running the adapter's
 * GROQ queries in tests. Acme Cloud is a fictional company.
 */

const ref = (id: string) => ({ _type: 'reference', _ref: id });
const imageRef = (id: string) => ({ _type: 'image', asset: ref(id) });
const fileRef = (id: string) => ({ _type: 'file', asset: ref(id) });
const block = (key: string, text: string, extra: Record<string, unknown> = {}) => ({
  _type: 'block',
  _key: key,
  style: 'normal',
  markDefs: [],
  children: [{ _type: 'span', _key: `${key}s`, text, marks: [] }],
  ...extra,
});

export const CDN = 'https://cdn.sanity.io';

export const assets: SanityDocument[] = [
  {
    _id: 'image-hero-1200x900-png',
    _type: 'sanity.imageAsset',
    url: `${CDN}/images/p/production/hero-1200x900.png`,
    metadata: { dimensions: { width: 1200, height: 900 }, lqip: 'data:image/png;base64,AAAA' },
  },
  {
    _id: 'image-logo-200x64-svg',
    _type: 'sanity.imageAsset',
    url: `${CDN}/images/p/production/logo-200x64.svg`,
    metadata: { dimensions: { width: 200, height: 64 } },
  },
  {
    _id: 'file-tour-mp4',
    _type: 'sanity.fileAsset',
    url: `${CDN}/files/p/production/tour.mp4`,
  },
  {
    _id: 'file-tour-vtt',
    _type: 'sanity.fileAsset',
    url: `${CDN}/files/p/production/tour.vtt`,
  },
];

export const taxonomy: SanityDocument[] = [
  { _id: 'type-guide', _type: 'resourceType', label: 'Guide', slug: { current: 'guide' } },
  { _id: 'type-webinar', _type: 'resourceType', label: 'Webinar', slug: { current: 'webinar' } },
  { _id: 'topic-security', _type: 'topic', label: 'Security', slug: { current: 'security' } },
  { _id: 'topic-cost', _type: 'topic', label: 'Cost', slug: { current: 'cost' } },
];

export const homePage: SanityDocument = {
  _id: 'page-home',
  _type: 'page',
  title: 'Home',
  slug: { current: 'home' },
  seo: { title: 'Acme Cloud', noIndex: false },
  blocks: [
    {
      _type: 'heroBlock',
      _key: 'hero',
      heading: 'Ship faster',
      variant: 'split',
      primaryCta: { _type: 'link', label: 'See pricing', page: ref('page-pricing') },
      secondaryCta: { _type: 'link', label: 'Book a demo', href: '/demo' },
      media: {
        _type: 'media',
        kind: 'image',
        image: {
          ...imageRef('image-hero-1200x900-png'),
          alt: 'Dashboard',
          crop: { _type: 'sanity.imageCrop', top: 0, bottom: 0.5, left: 0.25, right: 0.25 },
        },
      },
    },
    {
      _type: 'logoWallBlock',
      _key: 'logos',
      logos: [{ ...imageRef('image-logo-200x64-svg'), alt: 'Acme Freight' }],
      marquee: true,
    },
    {
      _type: 'mediaBlock',
      _key: 'video',
      media: {
        _type: 'media',
        kind: 'video',
        video: {
          file: fileRef('file-tour-mp4'),
          title: 'Product tour',
          width: 1280,
          height: 720,
          captions: [
            { _key: 'en', file: fileRef('file-tour-vtt'), srcLang: 'en', label: 'English' },
          ],
        },
      },
    },
    {
      _type: 'ctaBlock',
      _key: 'cta',
      heading: 'Ready?',
      background: 'accent',
      buttons: [
        { _key: 'b1', _type: 'link', label: 'Home', page: ref('page-home') },
        { _key: 'b2', _type: 'link', label: 'Sales', href: 'mailto:sales@acme-cloud.example' },
      ],
    },
  ],
};

export const pricingPage: SanityDocument = {
  _id: 'page-pricing',
  _type: 'page',
  title: 'Pricing',
  slug: { current: 'pricing' },
  seo: { noIndex: true },
  blocks: [
    {
      _type: 'pricingBlock',
      _key: 'pricing',
      anchor: 'plans',
      currency: 'USD',
      defaultPeriod: 'annual',
      tiers: [
        {
          _key: 't1',
          name: 'Team',
          price: { kind: 'fixed', monthly: 25, annual: 20 },
          features: ['SSO'],
          cta: { _type: 'link', label: 'Start', href: '/signup?plan=team' },
          highlighted: true,
        },
        {
          _key: 't2',
          name: 'Enterprise',
          price: { kind: 'custom', label: 'Custom' },
          cta: { _type: 'link', label: 'Talk to sales', href: '/contact-sales' },
        },
      ],
    },
    {
      _type: 'faqBlock',
      _key: 'faq',
      items: [
        {
          _key: 'q1',
          question: 'Can I change plans?',
          answer: [
            {
              ...block('a1', ''),
              markDefs: [{ _key: 'l1', _type: 'link', href: '/contact-sales' }],
              children: [
                { _type: 'span', _key: 'x1', text: 'Yes. ', marks: [] },
                { _type: 'span', _key: 'x2', text: 'Ask', marks: ['l1', 'strong'] },
                { _type: 'span', _key: 'x3', text: ' sales', marks: ['l1'] },
                { _type: 'span', _key: 'x4', text: '.', marks: [] },
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const pricingDraft: SanityDocument = {
  ...pricingPage,
  _id: 'drafts.page-pricing',
  title: 'Pricing (draft)',
};

export const resourcesPage: SanityDocument = {
  _id: 'page-resources',
  _type: 'page',
  title: 'Resources',
  slug: { current: 'resources' },
  blocks: [
    {
      _type: 'resourceListBlock',
      _key: 'list',
      typeFilters: [
        { _key: 'f1', ...ref('type-guide') },
        { _key: 'f2', ...ref('type-webinar') },
      ],
      topicFilters: [{ _key: 'f3', ...ref('topic-security') }],
      showSearch: true,
      pageSize: 2,
    },
  ],
};

/** A page whose only block is broken: a hero without a heading. */
export const brokenPage: SanityDocument = {
  _id: 'page-broken',
  _type: 'page',
  title: 'Broken',
  slug: { current: 'broken' },
  blocks: [{ _type: 'heroBlock', _key: 'bad', variant: 'centered' }],
};

export const resources: SanityDocument[] = [
  {
    _id: 'resource-1',
    _type: 'resource',
    title: 'Zero-trust networking guide',
    slug: { current: 'zero-trust' },
    summary: 'Identity-aware access, one service at a time.',
    type: ref('type-guide'),
    topics: [{ _key: 'a', ...ref('topic-security') }],
    publishedAt: '2026-09-16',
    href: '/resources/zero-trust',
    gated: false,
  },
  {
    _id: 'resource-2',
    _type: 'resource',
    title: 'Cutting cloud spend',
    slug: { current: 'cloud-spend' },
    summary: 'Budgets, alerts, and right-sizing.',
    type: ref('type-webinar'),
    topics: [{ _key: 'a', ...ref('topic-cost') }],
    publishedAt: '2026-10-14',
    href: '/resources/cloud-spend',
    image: { ...imageRef('image-hero-1200x900-png'), decorative: true },
    gated: true,
  },
  {
    _id: 'resource-3',
    _type: 'resource',
    title: 'Audit-ready access reviews',
    slug: { current: 'access-reviews' },
    summary: 'Security reviews without spreadsheets.',
    type: ref('type-guide'),
    topics: [{ _key: 'a', ...ref('topic-security') }],
    publishedAt: '2026-10-14',
    href: '/resources/access-reviews',
  },
];

export const singletons: SanityDocument[] = [
  {
    _id: 'siteSettings',
    _type: 'siteSettings',
    siteName: 'Acme Cloud',
    siteUrl: 'https://acme-cloud.example',
    homePage: ref('page-home'),
    defaultSeo: { title: 'Acme Cloud', description: 'Sample site.' },
  },
  {
    _id: 'navigation',
    _type: 'navigation',
    primary: [
      {
        _key: 'n1',
        label: 'Platform',
        href: '/platform',
        children: [
          {
            _key: 'c1',
            label: 'Pricing',
            page: ref('page-pricing'),
            description: 'Plans and prices',
          },
        ],
      },
      { _key: 'n2', label: 'Home', page: ref('page-home'), children: [] },
    ],
    cta: { label: 'Start free', href: '/signup' },
    footerColumns: [
      {
        _key: 'f1',
        heading: 'Product',
        links: [{ _key: 'l1', label: 'Pricing', page: ref('page-pricing') }],
      },
    ],
    legal: '© 2026 Acme Cloud. A fictional company.',
  },
];

export const redirects: SanityDocument[] = [
  {
    _id: 'redirect-2',
    _type: 'redirect',
    source: '/plans',
    destination: '/pricing',
    permanent: true,
  },
  { _id: 'redirect-1', _type: 'redirect', source: '/learn', destination: '/resources' },
  { _id: 'redirect-3', _type: 'redirect', source: '/incomplete' },
];

export const dataset: SanityDocument[] = [
  ...assets,
  ...taxonomy,
  homePage,
  pricingPage,
  pricingDraft,
  resourcesPage,
  brokenPage,
  ...resources,
  ...singletons,
  ...redirects,
];
