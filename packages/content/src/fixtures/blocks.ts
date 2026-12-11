import type {
  CtaBlock,
  FaqBlock,
  FeatureGridBlock,
  FormEmbedBlock,
  HeroBlock,
  LogoWallBlock,
  MediaBlock,
  PricingBlock,
  QuoteBlock,
  ResourceListBlock,
  RichTextBlock,
  StatsBlock,
} from '../schemas/blocks.js';
import type { LottieMedia, VideoMedia } from '../schemas/primitives.js';
import {
  architectureImage,
  avatarImage,
  fixtureAsset,
  heroImage,
  logoImages,
  lottiePoster,
  videoPoster,
} from './assets.js';
import { resourceTopics, resourceTypes } from './resources.js';

/*
 * Sample content for the fictional Acme Cloud brand. People, companies,
 * quotes, and figures are all made up.
 */

const lottieMedia: LottieMedia = {
  kind: 'lottie',
  src: fixtureAsset('pulse.json'),
  label: 'Animated rings pulse outward from the Acme Cloud mark',
  loop: true,
  autoplay: true,
  poster: lottiePoster,
};

const videoMedia: VideoMedia = {
  kind: 'video',
  src: fixtureAsset('product-tour.mp4'),
  title: 'Acme Cloud product tour (sample video)',
  width: 1280,
  height: 720,
  poster: videoPoster,
  captions: [{ src: fixtureAsset('product-tour.en.vtt'), srcLang: 'en', label: 'English' }],
};

export const heroSplit: HeroBlock = {
  key: 'hero-split',
  type: 'hero',
  variant: 'split',
  eyebrow: 'Cloud platform',
  heading: 'Ship, observe, and secure every service from one place',
  subheading:
    'Acme Cloud gives platform teams one workflow for deploys, monitoring, and access control, so product teams can ship without waiting on tickets.',
  primaryCta: { label: 'Start free trial', href: '/signup' },
  secondaryCta: { label: 'Book a demo', href: '/demo' },
  media: { kind: 'image', ...heroImage },
};

export const heroCentered: HeroBlock = {
  key: 'hero-centered',
  type: 'hero',
  variant: 'centered',
  eyebrow: 'Pricing',
  heading: 'Plans that grow with your platform',
  subheading: 'Start free, then pay per seat. Every plan includes deploys, logs, and metrics.',
  primaryCta: { label: 'Compare plans', href: '#plans' },
};

export const heroLottie: HeroBlock = {
  key: 'hero-lottie',
  type: 'hero',
  variant: 'split',
  eyebrow: 'Observability',
  heading: 'See problems before your customers do',
  subheading:
    'Traces, logs, and metrics share one timeline, so the cause is one click from the alert.',
  primaryCta: { label: 'Explore observability', href: '/platform/observability' },
  media: lottieMedia,
};

export const logoWallGrid: LogoWallBlock = {
  key: 'logos-grid',
  type: 'logoWall',
  heading: 'Trusted by teams at these fictional companies',
  logos: logoImages,
  marquee: false,
};

export const logoWallMarquee: LogoWallBlock = {
  ...logoWallGrid,
  key: 'logos-marquee',
  marquee: true,
};

export const featureGridThree: FeatureGridBlock = {
  key: 'features-three',
  type: 'featureGrid',
  heading: 'Everything a platform team needs',
  intro:
    'Replace a stack of point tools with one platform your developers already know how to use.',
  columns: 3,
  items: [
    {
      icon: 'workflow',
      title: 'Golden-path deploys',
      text: 'Templates turn a Git push into a reviewed, tested, and tracked release.',
      link: { label: 'How deploys work', href: '/platform/deploys' },
    },
    {
      icon: 'analytics',
      title: 'Built-in observability',
      text: 'Logs, metrics, and traces arrive pre-wired for every service you ship.',
      link: { label: 'See observability', href: '/platform/observability' },
    },
    {
      icon: 'shield',
      title: 'Access you can audit',
      text: 'Single sign-on, short-lived credentials, and a full audit trail by default.',
      link: { label: 'Security overview', href: '/security' },
    },
    {
      icon: 'cloud',
      title: 'Any region',
      text: 'Run in the region your customers and regulators expect.',
    },
    {
      icon: 'bolt',
      title: 'Fast rollbacks',
      text: 'Every release keeps its previous version warm, so rollback takes seconds.',
    },
    {
      icon: 'support',
      title: 'Humans on call',
      text: 'Reach an engineer, not a script, on every paid plan.',
    },
  ],
};

export const featureGridTwo: FeatureGridBlock = {
  key: 'features-two',
  type: 'featureGrid',
  heading: 'Built for the people who run the platform',
  columns: 2,
  items: [
    {
      icon: 'code',
      title: 'For developers',
      text: 'One CLI and one config file. Preview environments for every pull request.',
    },
    {
      icon: 'users',
      title: 'For platform leads',
      text: 'Guardrails, cost reports, and usage by team, without building them yourself.',
    },
  ],
};

export const featureGridFour: FeatureGridBlock = {
  key: 'features-four',
  type: 'featureGrid',
  heading: 'Secure by default',
  columns: 4,
  items: [
    { icon: 'lock', title: 'Encrypted everywhere', text: 'TLS in transit and encryption at rest.' },
    { icon: 'shield', title: 'Policy checks', text: 'Block risky deploys before they ship.' },
    { icon: 'users', title: 'SSO and SCIM', text: 'Provision and remove access from one place.' },
    { icon: 'globe', title: 'Data residency', text: 'Pin workloads and logs to a region.' },
  ],
};

export const statsBlock: StatsBlock = {
  key: 'stats',
  type: 'stats',
  heading: 'Acme Cloud by the numbers',
  items: [
    { value: '99.95%', label: 'Uptime target', footnote: 'Sample figure for a fictional company.' },
    {
      value: '3 min',
      label: 'Median deploy time',
      footnote: 'Sample figure for a fictional company.',
    },
    {
      value: '40%',
      label: 'Lower hosting spend',
      footnote: 'Sample figure for a fictional company.',
    },
    {
      value: '24/7',
      label: 'Engineer support',
      footnote: 'Sample figure for a fictional company.',
    },
  ],
};

export const quoteBlock: QuoteBlock = {
  key: 'quote',
  type: 'quote',
  quote:
    'We stopped maintaining our own deploy scripts in the first month. Our developers ship on their own now, and the platform team works on the roadmap instead of the queue.',
  name: 'Jordan Rivera',
  role: 'Head of Platform',
  company: 'Acme Freight (fictional)',
  avatar: avatarImage,
};

export const quoteNoAvatar: QuoteBlock = {
  key: 'quote-no-avatar',
  type: 'quote',
  quote: 'Audit prep went from two weeks of screenshots to one exported report.',
  name: 'Sam Okafor',
  role: 'Security Lead',
  company: 'Acme Bank (fictional)',
};

export const pricingBlock: PricingBlock = {
  key: 'pricing',
  type: 'pricing',
  anchor: 'plans',
  heading: 'Choose a plan',
  intro: 'Sample prices for a fictional product.',
  currency: 'USD',
  defaultPeriod: 'annual',
  annualNote: 'Save 20%',
  tiers: [
    {
      name: 'Starter',
      description: 'For small teams shipping their first services.',
      price: { kind: 'fixed', monthly: 0, annual: 0 },
      unit: 'free forever',
      features: ['Up to 3 services', 'Community support', '7-day log retention'],
      cta: { label: 'Start free', href: '/signup?plan=starter' },
      highlighted: false,
    },
    {
      name: 'Team',
      description: 'For growing teams that need guardrails.',
      price: { kind: 'fixed', monthly: 25, annual: 20 },
      unit: 'per user / month',
      features: [
        'Unlimited services',
        'Preview environments',
        '30-day log retention',
        'Single sign-on',
      ],
      cta: { label: 'Start Team trial', href: '/signup?plan=team' },
      highlighted: true,
      badge: 'Most popular',
    },
    {
      name: 'Enterprise',
      description: 'For organizations with compliance needs.',
      price: { kind: 'custom', label: 'Custom' },
      features: ['Everything in Team', 'Audit log export', 'Data residency', 'Named engineer'],
      cta: { label: 'Talk to sales', href: '/contact-sales' },
      highlighted: false,
    },
  ],
};

export const resourceListBlock: ResourceListBlock = {
  key: 'resource-list',
  type: 'resourceList',
  heading: 'Resource center',
  intro: 'Guides, reports, and recordings from the Acme Cloud team. All sample content.',
  filters: {
    types: Object.values(resourceTypes),
    topics: Object.values(resourceTopics),
  },
  showSearch: true,
  pageSize: 6,
};

export const ctaAccent: CtaBlock = {
  key: 'cta-accent',
  type: 'cta',
  heading: 'Ready to give your developers a paved road?',
  text: 'Start free in minutes, or talk to an engineer about your migration.',
  buttons: [
    { label: 'Start free trial', href: '/signup' },
    { label: 'Talk to sales', href: '/contact-sales' },
  ],
  background: 'accent',
};

export const ctaBand: CtaBlock = {
  ...ctaAccent,
  key: 'cta-band',
  heading: 'Still comparing plans?',
  text: 'Our team can walk you through pricing for your setup.',
  buttons: [{ label: 'Book a call', href: '/demo' }],
  background: 'band',
};

export const ctaPlain: CtaBlock = {
  ...ctaAccent,
  key: 'cta-plain',
  background: 'plain',
};

export const faqBlock: FaqBlock = {
  key: 'faq',
  type: 'faq',
  heading: 'Frequently asked questions',
  items: [
    {
      question: 'Can I change plans later?',
      answer: [
        {
          type: 'paragraph',
          children: [
            {
              type: 'text',
              text: 'Yes. Upgrades apply right away, and downgrades apply at the end of your billing period.',
            },
          ],
        },
      ],
    },
    {
      question: 'What counts as a user?',
      answer: [
        {
          type: 'paragraph',
          children: [
            { type: 'text', text: 'Anyone who signs in to the dashboard or CLI. ' },
            { type: 'text', text: 'Service accounts are free', marks: ['bold'] },
            { type: 'text', text: '.' },
          ],
        },
      ],
    },
    {
      question: 'Which regions are available?',
      answer: [
        {
          type: 'paragraph',
          children: [{ type: 'text', text: 'Every plan can deploy to these regions:' }],
        },
        {
          type: 'list',
          ordered: false,
          items: [
            { children: [{ type: 'text', text: 'North America (two regions)' }] },
            { children: [{ type: 'text', text: 'Europe (two regions)' }] },
            { children: [{ type: 'text', text: 'Asia Pacific (one region)' }] },
          ],
        },
      ],
    },
    {
      question: 'Do you offer discounts for nonprofits?',
      answer: [
        {
          type: 'paragraph',
          children: [
            { type: 'text', text: 'Yes. ' },
            {
              type: 'link',
              href: '/contact-sales',
              children: [{ type: 'text', text: 'Contact our sales team' }],
            },
            { type: 'text', text: ' with details about your organization.' },
          ],
        },
      ],
    },
  ],
};

export const richTextBlock: RichTextBlock = {
  key: 'rich-text',
  type: 'richText',
  content: [
    {
      type: 'heading',
      level: 2,
      children: [{ type: 'text', text: 'Why we built Acme Cloud' }],
    },
    {
      type: 'paragraph',
      children: [
        { type: 'text', text: 'Most platform teams spend their week on ' },
        { type: 'text', text: 'tickets', marks: ['italic'] },
        { type: 'text', text: ', not on the platform. Acme Cloud moves the routine work to ' },
        {
          type: 'link',
          href: '/platform/deploys',
          children: [{ type: 'text', text: 'self-serve workflows' }],
        },
        { type: 'text', text: ' with guardrails built in.' },
      ],
    },
    {
      type: 'heading',
      level: 3,
      children: [{ type: 'text', text: 'What you get on day one' }],
    },
    {
      type: 'list',
      ordered: true,
      items: [
        { children: [{ type: 'text', text: 'Connect a Git repository.' }] },
        {
          children: [{ type: 'text', text: 'Pick a template for your service:' }],
          sublist: {
            type: 'list',
            ordered: false,
            items: [
              { children: [{ type: 'text', text: 'Web app' }] },
              { children: [{ type: 'text', text: 'Background worker' }] },
              { children: [{ type: 'text', text: 'Scheduled job' }] },
            ],
          },
        },
        {
          children: [
            { type: 'text', text: 'Push to ' },
            { type: 'text', text: 'main', marks: ['code'] },
            { type: 'text', text: ' and watch it deploy.' },
          ],
        },
      ],
    },
    {
      type: 'quote',
      children: [
        {
          type: 'paragraph',
          children: [
            { type: 'text', text: 'The best platform is the one developers never notice.' },
          ],
        },
      ],
      citation: 'Acme Cloud design principles',
    },
    {
      type: 'image',
      image: architectureImage,
      caption: 'How a commit moves through Acme Cloud.',
    },
    {
      type: 'buttons',
      buttons: [
        { label: 'Read the docs', href: '/docs' },
        { label: 'See pricing', href: '/pricing' },
      ],
    },
  ],
};

export const mediaImage: MediaBlock = {
  key: 'media-image',
  type: 'media',
  media: { kind: 'image', ...architectureImage },
  caption: 'Every commit runs through the same build, deploy, and observe stages.',
};

export const mediaVideo: MediaBlock = {
  key: 'media-video',
  type: 'media',
  media: videoMedia,
  caption: 'A short sample video with captions.',
};

export const mediaLottie: MediaBlock = {
  key: 'media-lottie',
  type: 'media',
  media: lottieMedia,
  caption: 'Lottie animation with a pause control and a static fallback for reduced motion.',
};

export const formEmbedHubspot: FormEmbedBlock = {
  key: 'form-hubspot',
  type: 'formEmbed',
  heading: 'Book a demo',
  intro: 'Tell us about your platform and we will set up a walkthrough.',
  provider: 'hubspot',
  formId: 'sample-demo-request',
};

export const formEmbedMarketo: FormEmbedBlock = {
  key: 'form-marketo',
  type: 'formEmbed',
  heading: 'Download the e-book',
  provider: 'marketo',
  formId: '1234',
};
