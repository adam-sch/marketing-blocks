import { hrefSchema, slugSegmentSchema } from '@marketing-blocks/content';
import { BookIcon } from '@sanity/icons/Book';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { matchesSchema } from '../../validation.js';

export const resource = defineType({
  name: 'resource',
  title: 'Resource',
  type: 'document',
  icon: BookIcon,
  fields: [
    defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'title' },
      validation: (rule) =>
        rule
          .required()
          .custom((slug: { current?: string } | undefined) =>
            slug?.current && !slugSegmentSchema.safeParse(slug.current).success
              ? 'Use lowercase words separated by hyphens'
              : true,
          ),
    }),
    defineField({
      name: 'summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'type',
      type: 'reference',
      to: [{ type: 'resourceType' }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'topics',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'topic' }] })],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published',
      type: 'date',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'href',
      title: 'URL',
      description: 'Where the resource lives, such as /resources/platform-guide or a PDF URL.',
      type: 'string',
      validation: (rule) =>
        rule
          .required()
          .custom(matchesSchema(hrefSchema, 'Use a path like /resources/guide or an http(s) URL')),
    }),
    defineField({ name: 'image', type: 'accessibleImage' }),
    defineField({
      name: 'gated',
      description: 'Visitors fill in a form before they can read it.',
      type: 'boolean',
      initialValue: false,
    }),
  ],
  orderings: [
    {
      name: 'publishedAtDesc',
      title: 'Newest first',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', type: 'type.label', date: 'publishedAt', media: 'image' },
    prepare: ({ title, type, date, media }) => ({
      title,
      subtitle: [type, date].filter(Boolean).join(' · '),
      media,
    }),
  },
});
