import { hrefSchema } from '@marketing-blocks/content';
import { BlockquoteIcon } from '@sanity/icons/Blockquote';
import { ImageIcon } from '@sanity/icons/Image';
import { LinkIcon } from '@sanity/icons/Link';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { matchesSchema } from '../../validation.js';

const linkAnnotation = defineArrayMember({
  name: 'link',
  title: 'Link',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'href',
      title: 'URL',
      type: 'string',
      validation: (rule) =>
        rule
          .required()
          .custom(
            matchesSchema(
              hrefSchema,
              'Use a path like /pricing, an #anchor, an http(s) URL, mailto: or tel:',
            ),
          ),
    }),
  ],
});

const marks = {
  decorators: [
    { title: 'Bold', value: 'strong' },
    { title: 'Italic', value: 'em' },
    { title: 'Code', value: 'code' },
    { title: 'Strikethrough', value: 'strike-through' },
  ],
  annotations: [linkAnnotation],
};

/**
 * Portable Text limited to what the shared rich-text tree can express:
 * paragraphs, headings h2 to h6, nested lists, quotes, images, and buttons.
 * The page's h1 belongs to the hero, so editors can't add one here.
 */
export const richText = defineType({
  name: 'richText',
  title: 'Rich text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'Heading 2', value: 'h2' },
        { title: 'Heading 3', value: 'h3' },
        { title: 'Heading 4', value: 'h4' },
        { title: 'Heading 5', value: 'h5' },
        { title: 'Heading 6', value: 'h6' },
      ],
      lists: [
        { title: 'Bulleted', value: 'bullet' },
        { title: 'Numbered', value: 'number' },
      ],
      marks,
    }),
    defineArrayMember({
      name: 'richTextQuote',
      title: 'Quote',
      type: 'object',
      icon: BlockquoteIcon,
      fields: [
        defineField({
          name: 'body',
          type: 'array',
          of: [defineArrayMember({ type: 'block', styles: [], lists: [], marks })],
          validation: (rule) => rule.required().min(1),
        }),
        defineField({ name: 'citation', type: 'string' }),
      ],
      preview: {
        select: { body: 'body', citation: 'citation' },
        prepare: ({ body, citation }) => ({
          title: body?.[0]?.children?.[0]?.text ?? 'Quote',
          subtitle: citation,
        }),
      },
    }),
    defineArrayMember({
      name: 'richTextImage',
      title: 'Image',
      type: 'object',
      icon: ImageIcon,
      fields: [
        defineField({
          name: 'image',
          type: 'accessibleImage',
          validation: (rule) => rule.required(),
        }),
        defineField({ name: 'caption', type: 'string' }),
      ],
      preview: { select: { title: 'caption', media: 'image' } },
    }),
    defineArrayMember({
      name: 'richTextButtons',
      title: 'Buttons',
      type: 'object',
      icon: LinkIcon,
      fields: [
        defineField({
          name: 'buttons',
          type: 'array',
          of: [defineArrayMember({ type: 'link' })],
          validation: (rule) => rule.required().min(1),
        }),
      ],
      preview: {
        select: { first: 'buttons.0.label', second: 'buttons.1.label' },
        prepare: ({ first, second }) => ({
          title: [first, second].filter(Boolean).join(' · ') || 'Buttons',
          subtitle: 'Buttons',
        }),
      },
    }),
  ],
});
