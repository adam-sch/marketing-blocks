import { CogIcon } from '@sanity/icons/Cog';
import { defineField, defineType } from 'sanity';

/** Singleton: there is one document, with the id `siteSettings`. */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({ name: 'siteName', type: 'string', validation: (rule) => rule.required() }),
    defineField({
      name: 'siteUrl',
      title: 'Site URL',
      description: 'The production URL, used for canonical links and the sitemap.',
      type: 'url',
      validation: (rule) => rule.required().uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'homePage',
      description: 'The page served at /.',
      type: 'reference',
      to: [{ type: 'page' }],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'defaultSeo', title: 'Default SEO', type: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
});
