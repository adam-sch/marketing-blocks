import { z } from 'zod';
import {
  anchorSchema,
  ctaSchema,
  imageSchema,
  mediaSchema,
  taxonomyTermSchema,
} from './primitives.js';
import { richTextSchema } from './rich-text.js';

/** Fields every block carries, whatever its type. */
const blockBase = {
  /** Stable key within the page (Sanity `_key`, Gutenberg `clientId`). Used as the React key. */
  key: z.string().min(1),
  /** Optional id so navigation can link to the section, such as `/pricing#plans`. */
  anchor: anchorSchema.optional(),
};

const optionalText = z.string().trim().min(1).optional();

export const heroBlockSchema = z.object({
  ...blockBase,
  type: z.literal('hero'),
  eyebrow: optionalText,
  heading: z.string().trim().min(1),
  subheading: optionalText,
  primaryCta: ctaSchema.optional(),
  secondaryCta: ctaSchema.optional(),
  media: mediaSchema.optional(),
  variant: z.enum(['split', 'centered']),
});

export const logoWallBlockSchema = z.object({
  ...blockBase,
  type: z.literal('logoWall'),
  heading: optionalText,
  logos: z.array(imageSchema).min(1),
  marquee: z.boolean(),
});

/** Icon names the block library knows how to draw. CMS editors pick from this list. */
export const featureIconNames = [
  'analytics',
  'bolt',
  'cloud',
  'code',
  'globe',
  'lock',
  'shield',
  'support',
  'users',
  'workflow',
] as const;

export const featureIconSchema = z.enum(featureIconNames);

export const featureItemSchema = z.object({
  icon: featureIconSchema.optional(),
  title: z.string().trim().min(1),
  text: z.string().trim().min(1),
  link: ctaSchema.optional(),
});

export const featureGridBlockSchema = z.object({
  ...blockBase,
  type: z.literal('featureGrid'),
  heading: optionalText,
  intro: optionalText,
  columns: z.literal([2, 3, 4]),
  items: z.array(featureItemSchema).min(1),
});

export const statItemSchema = z.object({
  /** Display string, such as `99.95%` or `3x`. */
  value: z.string().trim().min(1),
  label: z.string().trim().min(1),
  footnote: optionalText,
});

export const statsBlockSchema = z.object({
  ...blockBase,
  type: z.literal('stats'),
  heading: optionalText,
  items: z.array(statItemSchema).min(1).max(6),
});

export const quoteBlockSchema = z.object({
  ...blockBase,
  type: z.literal('quote'),
  quote: z.string().trim().min(1),
  name: z.string().trim().min(1),
  role: optionalText,
  company: optionalText,
  avatar: imageSchema.optional(),
});

export const billingPeriods = ['monthly', 'annual'] as const;
export const billingPeriodSchema = z.enum(billingPeriods);

/**
 * Fixed prices are per month in the block's currency. `annual` is the
 * per-month price when billed yearly. Custom prices show a label instead,
 * such as "Talk to sales".
 */
export const tierPriceSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('fixed'),
    monthly: z.number().nonnegative(),
    annual: z.number().nonnegative(),
  }),
  z.object({
    kind: z.literal('custom'),
    label: z.string().trim().min(1),
  }),
]);

export const pricingTierSchema = z.object({
  name: z.string().trim().min(1),
  description: optionalText,
  price: tierPriceSchema,
  /** Unit shown after a fixed price, such as "per user / month". */
  unit: optionalText,
  features: z.array(z.string().trim().min(1)),
  cta: ctaSchema,
  highlighted: z.boolean(),
  /** Short label on a highlighted tier, such as "Most popular". */
  badge: optionalText,
});

export const pricingBlockSchema = z.object({
  ...blockBase,
  type: z.literal('pricing'),
  heading: optionalText,
  intro: optionalText,
  /** ISO 4217 currency code. */
  currency: z.string().regex(/^[A-Z]{3}$/, 'Expected an ISO 4217 code like USD'),
  defaultPeriod: billingPeriodSchema,
  /** Shown next to the annual option, such as "Save 20%". */
  annualNote: optionalText,
  tiers: z.array(pricingTierSchema).min(1).max(4),
});

export const resourceListBlockSchema = z.object({
  ...blockBase,
  type: z.literal('resourceList'),
  heading: optionalText,
  intro: optionalText,
  /** Options for each filter. An empty list hides that filter. */
  filters: z.object({
    types: z.array(taxonomyTermSchema),
    topics: z.array(taxonomyTermSchema),
  }),
  showSearch: z.boolean(),
  pageSize: z.int().min(1).max(48),
});

export const ctaBlockSchema = z.object({
  ...blockBase,
  type: z.literal('cta'),
  heading: z.string().trim().min(1),
  text: optionalText,
  buttons: z.array(ctaSchema).min(1).max(2),
  background: z.enum(['plain', 'band', 'accent']),
});

export const faqItemSchema = z.object({
  question: z.string().trim().min(1),
  answer: richTextSchema.min(1),
});

export const faqBlockSchema = z.object({
  ...blockBase,
  type: z.literal('faq'),
  heading: optionalText,
  items: z.array(faqItemSchema).min(1),
});

export const richTextBlockSchema = z.object({
  ...blockBase,
  type: z.literal('richText'),
  content: richTextSchema.min(1),
});

export const mediaBlockSchema = z.object({
  ...blockBase,
  type: z.literal('media'),
  media: mediaSchema,
  caption: optionalText,
});

export const formProviders = ['hubspot', 'marketo', 'custom'] as const;

export const formEmbedBlockSchema = z.object({
  ...blockBase,
  type: z.literal('formEmbed'),
  heading: optionalText,
  intro: optionalText,
  provider: z.enum(formProviders),
  formId: z.string().trim().min(1),
});

export const blockSchema = z.discriminatedUnion('type', [
  heroBlockSchema,
  logoWallBlockSchema,
  featureGridBlockSchema,
  statsBlockSchema,
  quoteBlockSchema,
  pricingBlockSchema,
  resourceListBlockSchema,
  ctaBlockSchema,
  faqBlockSchema,
  richTextBlockSchema,
  mediaBlockSchema,
  formEmbedBlockSchema,
]);

/** Every block's schema, keyed by its `type` discriminator. */
export const blockSchemas = {
  hero: heroBlockSchema,
  logoWall: logoWallBlockSchema,
  featureGrid: featureGridBlockSchema,
  stats: statsBlockSchema,
  quote: quoteBlockSchema,
  pricing: pricingBlockSchema,
  resourceList: resourceListBlockSchema,
  cta: ctaBlockSchema,
  faq: faqBlockSchema,
  richText: richTextBlockSchema,
  media: mediaBlockSchema,
  formEmbed: formEmbedBlockSchema,
} as const satisfies { [K in Block['type']]: z.ZodType<Extract<Block, { type: K }>> };

export const blockTypes = Object.keys(blockSchemas) as BlockType[];

export type HeroBlock = z.infer<typeof heroBlockSchema>;
export type LogoWallBlock = z.infer<typeof logoWallBlockSchema>;
export type FeatureIconName = z.infer<typeof featureIconSchema>;
export type FeatureItem = z.infer<typeof featureItemSchema>;
export type FeatureGridBlock = z.infer<typeof featureGridBlockSchema>;
export type StatItem = z.infer<typeof statItemSchema>;
export type StatsBlock = z.infer<typeof statsBlockSchema>;
export type QuoteBlock = z.infer<typeof quoteBlockSchema>;
export type BillingPeriod = z.infer<typeof billingPeriodSchema>;
export type TierPrice = z.infer<typeof tierPriceSchema>;
export type PricingTier = z.infer<typeof pricingTierSchema>;
export type PricingBlock = z.infer<typeof pricingBlockSchema>;
export type ResourceListBlock = z.infer<typeof resourceListBlockSchema>;
export type CtaBlock = z.infer<typeof ctaBlockSchema>;
export type FaqItem = z.infer<typeof faqItemSchema>;
export type FaqBlock = z.infer<typeof faqBlockSchema>;
export type RichTextBlock = z.infer<typeof richTextBlockSchema>;
export type MediaBlock = z.infer<typeof mediaBlockSchema>;
export type FormProvider = z.infer<typeof formEmbedBlockSchema>['provider'];
export type FormEmbedBlock = z.infer<typeof formEmbedBlockSchema>;

export type Block = z.infer<typeof blockSchema>;
export type BlockType = Block['type'];
export type BlockOfType<T extends BlockType> = Extract<Block, { type: T }>;
