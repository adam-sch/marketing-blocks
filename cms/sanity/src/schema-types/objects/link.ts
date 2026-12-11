import { hrefSchema } from '@marketing-blocks/content';
import { LinkIcon } from '@sanity/icons/Link';
import { defineField, defineType } from 'sanity';
import { matchesSchema } from '../../validation.js';

const hrefMessage = 'Use a path like /pricing, an #anchor, an http(s) URL, mailto: or tel:';

/** Fields shared by every link: a label, plus either a page reference or a URL. */
export const linkFields = [
  defineField({
    name: 'label',
    type: 'string',
    validation: (rule) => rule.required(),
  }),
  defineField({
    name: 'page',
    title: 'Page',
    description: 'Link to a page on this site. Its URL follows the page if the slug changes.',
    type: 'reference',
    to: [{ type: 'page' }],
    hidden: ({ parent }) => Boolean((parent as { href?: string } | undefined)?.href),
  }),
  defineField({
    name: 'href',
    title: 'URL',
    description: 'Or a URL: /signup?plan=team, #plans, https://…, mailto:… or tel:…',
    type: 'string',
    hidden: ({ parent }) => Boolean((parent as { page?: unknown } | undefined)?.page),
    validation: (rule) => rule.custom(matchesSchema(hrefSchema, hrefMessage)),
  }),
];

export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  icon: LinkIcon,
  fields: linkFields,
  validation: (rule) =>
    rule.custom((value: { page?: unknown; href?: string } | undefined) => {
      if (!value) return true;
      return value.page || value.href ? true : 'Choose a page or enter a URL';
    }),
  preview: {
    select: { title: 'label', href: 'href', slug: 'page.slug.current' },
    prepare: ({ title, href, slug }) => ({
      title,
      subtitle: href ?? (slug ? `/${slug}` : undefined),
    }),
  },
});
