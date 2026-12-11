import { SearchIcon } from '@sanity/icons/Search';
import { defineField, defineType } from 'sanity';

export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  icon: SearchIcon,
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: 'title',
      description: 'The page title in search results and browser tabs.',
      type: 'string',
      validation: (rule) =>
        rule.max(70).warning('Search engines usually cut titles at about 60 characters'),
    }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 3,
      validation: (rule) =>
        rule.max(200).warning('Search engines usually cut descriptions at about 160 characters'),
    }),
    defineField({
      name: 'canonicalUrl',
      title: 'Canonical URL',
      description: 'Only set this when the page duplicates another URL.',
      type: 'url',
      validation: (rule) => rule.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'noIndex',
      title: 'Hide from search engines',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({ name: 'ogImage', title: 'Social sharing image', type: 'accessibleImage' }),
  ],
});
