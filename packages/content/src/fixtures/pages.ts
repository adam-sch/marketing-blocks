import type { Page } from '../schemas/site.js';
import {
  ctaAccent,
  ctaBand,
  faqBlock,
  featureGridFour,
  featureGridThree,
  formEmbedHubspot,
  heroCentered,
  heroSplit,
  logoWallMarquee,
  mediaImage,
  mediaLottie,
  mediaVideo,
  pricingBlock,
  quoteBlock,
  resourceListBlock,
  richTextBlock,
  statsBlock,
} from './blocks.js';

export const homePage: Page = {
  id: 'page-home',
  slug: '',
  title: 'Home',
  seo: {
    title: 'Acme Cloud: one platform for deploys, observability, and access',
    description: 'Give product teams a paved road to production. Sample site.',
  },
  blocks: [heroSplit, logoWallMarquee, featureGridThree, statsBlock, quoteBlock, ctaAccent],
};

export const pricingPage: Page = {
  id: 'page-pricing',
  slug: 'pricing',
  title: 'Pricing',
  seo: { title: 'Pricing | Acme Cloud' },
  blocks: [heroCentered, pricingBlock, faqBlock, ctaBand],
};

export const resourcesPage: Page = {
  id: 'page-resources',
  slug: 'resources',
  title: 'Resources',
  seo: { title: 'Resources | Acme Cloud' },
  blocks: [
    {
      key: 'resources-hero',
      type: 'hero',
      variant: 'centered',
      eyebrow: 'Resource center',
      heading: 'Learn how platform teams ship faster',
      subheading: 'Guides, reports, webinars, and sample case studies.',
    },
    resourceListBlock,
  ],
};

/** Every block type on one page, for end-to-end and accessibility tests. */
export const kitchenSinkPage: Page = {
  id: 'page-kitchen-sink',
  slug: 'kitchen-sink',
  title: 'Kitchen sink',
  seo: { title: 'Every block | Acme Cloud', noIndex: true },
  blocks: [
    heroSplit,
    logoWallMarquee,
    featureGridThree,
    featureGridFour,
    statsBlock,
    quoteBlock,
    pricingBlock,
    resourceListBlock,
    ctaAccent,
    faqBlock,
    richTextBlock,
    mediaImage,
    mediaVideo,
    mediaLottie,
    formEmbedHubspot,
  ],
};

export const pages: Page[] = [homePage, pricingPage, resourcesPage, kitchenSinkPage];
