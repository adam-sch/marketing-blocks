import { z } from 'zod';

/**
 * Links may point to a root-relative path, an in-page anchor, a query string,
 * an http(s) URL, or a mailto:/tel: address. Everything else (javascript:,
 * data:, protocol-relative //host) is rejected so CMS content can never
 * inject a script URL into an href.
 */
const SAFE_HREF = /^(?:\/(?!\/)|#|\?|https?:\/\/|mailto:|tel:)/i;

/** Asset URLs: an absolute http(s) URL or a root-relative path. */
const ASSET_URL = /^(?:https?:\/\/|\/(?!\/))/i;

const SLUG_SEGMENT = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const hrefSchema = z
  .string()
  .trim()
  .regex(SAFE_HREF, 'Expected a relative path, #anchor, http(s) URL, mailto: or tel:');

export const assetUrlSchema = z
  .string()
  .trim()
  .regex(ASSET_URL, 'Expected an http(s) URL or a root-relative path');

/** One URL path segment, such as `case-study`. */
export const slugSegmentSchema = z.string().regex(SLUG_SEGMENT, 'Expected a lowercase-kebab slug');

/**
 * A page slug is its URL path without leading or trailing slashes, so it lines
 * up with a Next.js optional catch-all route: `['solutions', 'security']`
 * joins to `solutions/security`. The home page is the empty string.
 */
export const pageSlugSchema = z
  .string()
  .regex(
    /^(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/,
    'Expected path segments like `solutions/security`, or an empty string for the home page',
  );

/** An id for in-page links, such as `#pricing`. */
export const anchorSchema = z
  .string()
  .regex(/^[a-z][a-z0-9-]*$/, 'Expected a lowercase id like `pricing`');

export const imageSchema = z.object({
  src: assetUrlSchema,
  /** An empty string marks the image as decorative. */
  alt: z.string(),
  /** Intrinsic size. Required so every image reserves its space and avoids layout shift. */
  width: z.int().positive(),
  height: z.int().positive(),
  /** Optional low-quality placeholder, as a data: URL. */
  blurDataUrl: z.string().startsWith('data:image/').optional(),
});

export const linkSchema = z.object({
  label: z.string().trim().min(1),
  href: hrefSchema,
});

/** A call-to-action button. Where several appear together, the first is styled as primary. */
export const ctaSchema = linkSchema;

export const imageMediaSchema = imageSchema.extend({
  kind: z.literal('image'),
});

export const captionTrackSchema = z.object({
  src: assetUrlSchema,
  srcLang: z.string().min(2),
  label: z.string().min(1),
});

export const videoMediaSchema = z.object({
  kind: z.literal('video'),
  src: assetUrlSchema,
  /** Accessible name for the video. */
  title: z.string().trim().min(1),
  width: z.int().positive(),
  height: z.int().positive(),
  poster: imageSchema.optional(),
  captions: z.array(captionTrackSchema).optional(),
});

export const lottieMediaSchema = z.object({
  kind: z.literal('lottie'),
  /** URL of the Lottie JSON file. */
  src: assetUrlSchema,
  /** Describes the animation for screen readers. An empty string marks it as decorative. */
  label: z.string(),
  loop: z.boolean(),
  autoplay: z.boolean(),
  /** Static frame shown before the player loads and when reduced motion is requested. */
  poster: imageSchema,
});

export const mediaSchema = z.discriminatedUnion('kind', [
  imageMediaSchema,
  videoMediaSchema,
  lottieMediaSchema,
]);

/** A term in a taxonomy, such as a resource type or topic. */
export const taxonomyTermSchema = z.object({
  slug: slugSegmentSchema,
  label: z.string().trim().min(1),
});

export const seoSchema = z.object({
  title: z.string().trim().min(1).optional(),
  description: z.string().trim().min(1).optional(),
  canonicalUrl: z.url({ protocol: /^https?$/ }).optional(),
  noIndex: z.boolean().optional(),
  ogImage: imageSchema.optional(),
});

export type Href = z.infer<typeof hrefSchema>;
export type Image = z.infer<typeof imageSchema>;
export type Link = z.infer<typeof linkSchema>;
export type Cta = z.infer<typeof ctaSchema>;
export type ImageMedia = z.infer<typeof imageMediaSchema>;
export type VideoMedia = z.infer<typeof videoMediaSchema>;
export type LottieMedia = z.infer<typeof lottieMediaSchema>;
export type CaptionTrack = z.infer<typeof captionTrackSchema>;
export type Media = z.infer<typeof mediaSchema>;
export type TaxonomyTerm = z.infer<typeof taxonomyTermSchema>;
export type Seo = z.infer<typeof seoSchema>;
