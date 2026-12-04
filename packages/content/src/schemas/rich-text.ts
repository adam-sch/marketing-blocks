import { z } from 'zod';
import { ctaSchema, hrefSchema, imageSchema } from './primitives.js';

/**
 * A small, CMS-neutral rich-text tree. Sanity Portable Text and the Gutenberg
 * core blocks (paragraph, heading, list, image, buttons, quote) both map to it,
 * so one renderer serves both.
 */

export const markSchema = z.enum(['bold', 'italic', 'code', 'strikethrough']);

export const textNodeSchema = z.object({
  type: z.literal('text'),
  text: z.string(),
  marks: z.array(markSchema).optional(),
});

export const linkNodeSchema = z.object({
  type: z.literal('link'),
  href: hrefSchema,
  children: z.array(textNodeSchema).min(1),
});

export const lineBreakNodeSchema = z.object({
  type: z.literal('lineBreak'),
});

export const inlineNodeSchema = z.discriminatedUnion('type', [
  textNodeSchema,
  linkNodeSchema,
  lineBreakNodeSchema,
]);

export const paragraphNodeSchema = z.object({
  type: z.literal('paragraph'),
  children: z.array(inlineNodeSchema),
});

/** Levels start at 2: the page's h1 belongs to the hero or page title. */
export const headingNodeSchema = z.object({
  type: z.literal('heading'),
  level: z.literal([2, 3, 4, 5, 6]),
  children: z.array(inlineNodeSchema),
});

// Lists nest. The getters' return types are spelled out so declaration
// files keep the recursive type instead of eliding it to `any`.
export const listItemSchema = z.object({
  children: z.array(inlineNodeSchema),
  get sublist(): z.ZodOptional<typeof listNodeSchema> {
    return listNodeSchema.optional();
  },
});

export const listNodeSchema = z.object({
  type: z.literal('list'),
  ordered: z.boolean(),
  get items(): z.ZodArray<typeof listItemSchema> {
    return z.array(listItemSchema).min(1);
  },
});

export const quoteNodeSchema = z.object({
  type: z.literal('quote'),
  children: z.array(paragraphNodeSchema).min(1),
  citation: z.string().optional(),
});

export const imageNodeSchema = z.object({
  type: z.literal('image'),
  image: imageSchema,
  caption: z.string().optional(),
});

export const buttonsNodeSchema = z.object({
  type: z.literal('buttons'),
  buttons: z.array(ctaSchema).min(1),
});

export const richTextNodeSchema = z.discriminatedUnion('type', [
  paragraphNodeSchema,
  headingNodeSchema,
  listNodeSchema,
  quoteNodeSchema,
  imageNodeSchema,
  buttonsNodeSchema,
]);

export const richTextSchema = z.array(richTextNodeSchema);

export type Mark = z.infer<typeof markSchema>;
export type TextNode = z.infer<typeof textNodeSchema>;
export type LinkNode = z.infer<typeof linkNodeSchema>;
export type LineBreakNode = z.infer<typeof lineBreakNodeSchema>;
export type InlineNode = z.infer<typeof inlineNodeSchema>;
export type ParagraphNode = z.infer<typeof paragraphNodeSchema>;
export type HeadingNode = z.infer<typeof headingNodeSchema>;
export type ListItem = z.infer<typeof listItemSchema>;
export type ListNode = z.infer<typeof listNodeSchema>;
export type QuoteNode = z.infer<typeof quoteNodeSchema>;
export type ImageNode = z.infer<typeof imageNodeSchema>;
export type ButtonsNode = z.infer<typeof buttonsNodeSchema>;
export type RichTextNode = z.infer<typeof richTextNodeSchema>;
export type RichText = z.infer<typeof richTextSchema>;
