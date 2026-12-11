import { z } from 'zod';
import { blockSchema } from './blocks.js';
import {
  ctaSchema,
  hrefSchema,
  imageSchema,
  linkSchema,
  pageSlugSchema,
  seoSchema,
  slugSegmentSchema,
  taxonomyTermSchema,
} from './primitives.js';

export const pageSchema = z.object({
  id: z.string().min(1),
  slug: pageSlugSchema,
  title: z.string().trim().min(1),
  seo: seoSchema,
  blocks: z.array(blockSchema),
});

export const navChildSchema = linkSchema.extend({
  description: z.string().trim().min(1).optional(),
});

export const navItemSchema = linkSchema.extend({
  children: z.array(navChildSchema).optional(),
});

export const footerColumnSchema = z.object({
  heading: z.string().trim().min(1),
  links: z.array(linkSchema),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().trim().min(1),
  siteUrl: z.url({ protocol: /^https?$/ }),
  defaultSeo: seoSchema,
  navigation: z.object({
    primary: z.array(navItemSchema),
    cta: ctaSchema.optional(),
  }),
  footer: z.object({
    columns: z.array(footerColumnSchema),
    legal: z.string().trim().min(1),
  }),
});

export const redirectSchema = z.object({
  /** Root-relative path, such as `/old-pricing`. */
  source: z.string().regex(/^\/(?!\/)/, 'Expected a root-relative path'),
  destination: hrefSchema,
  permanent: z.boolean(),
});

export const resourceSchema = z.object({
  id: z.string().min(1),
  slug: slugSegmentSchema,
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  type: taxonomyTermSchema,
  topics: z.array(taxonomyTermSchema),
  /** ISO date, such as `2026-10-14`. */
  publishedAt: z.iso.date(),
  href: hrefSchema,
  image: imageSchema.optional(),
  /** Gated resources sit behind a form. */
  gated: z.boolean(),
});

export const resourceQuerySchema = z.object({
  /** Resource type slug. */
  type: slugSegmentSchema.optional(),
  /** Topic slug. */
  topic: slugSegmentSchema.optional(),
  search: z.string().trim().min(1).optional(),
  /** 1-based. */
  page: z.int().min(1),
  pageSize: z.int().min(1).max(100),
});

export const resourceResultsSchema = z.object({
  items: z.array(resourceSchema),
  /** Total matches across all pages. */
  total: z.int().nonnegative(),
});

export type Page = z.infer<typeof pageSchema>;
export type NavChild = z.infer<typeof navChildSchema>;
export type NavItem = z.infer<typeof navItemSchema>;
export type FooterColumn = z.infer<typeof footerColumnSchema>;
export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type Redirect = z.infer<typeof redirectSchema>;
export type Resource = z.infer<typeof resourceSchema>;
export type ResourceQuery = z.infer<typeof resourceQuerySchema>;
export type ResourceResults = z.infer<typeof resourceResultsSchema>;
