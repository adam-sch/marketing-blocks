import { pageSlugSchema } from '@marketing-blocks/content';
import { DocumentIcon } from '@sanity/icons/Document';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { blockSchemaTypes } from '../blocks/index.js';

/** Turns a title into a slug, keeping slashes so pages can nest: `Solutions/Security` → `solutions/security`. */
export function slugifyPath(input: string): string {
  return input
    .toLowerCase()
    .split('/')
    .map((segment) =>
      segment
        .normalize('NFKD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, ''),
    )
    .filter(Boolean)
    .join('/');
}

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  icon: DocumentIcon,
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      description: 'Used in the Studio and as the fallback browser title.',
      type: 'string',
      group: 'content',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      description:
        'The URL path without slashes at either end, such as pricing or solutions/security. The home page is picked in Site settings, so its slug is never shown.',
      type: 'slug',
      group: 'content',
      options: { source: 'title', slugify: slugifyPath, maxLength: 200 },
      validation: (rule) =>
        rule
          .required()
          .custom((slug: { current?: string } | undefined) =>
            slug?.current && !pageSlugSchema.safeParse(slug.current).success
              ? 'Use lowercase words separated by hyphens, with / between path segments'
              : true,
          ),
    }),
    defineField({
      name: 'blocks',
      description: 'The page’s sections, top to bottom.',
      type: 'array',
      group: 'content',
      of: blockSchemaTypes.map((block) => defineArrayMember({ type: block.name })),
      options: {
        insertMenu: {
          views: [{ name: 'list' }, { name: 'grid' }],
        },
      },
    }),
    defineField({ name: 'seo', title: 'SEO', type: 'seo', group: 'seo' }),
  ],
  preview: {
    select: { title: 'title', slug: 'slug.current' },
    prepare: ({ title, slug }) => ({ title, subtitle: slug ? `/${slug}` : undefined }),
  },
});
