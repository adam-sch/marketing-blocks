import { hrefSchema } from '@marketing-blocks/content';
import { TransferIcon } from '@sanity/icons/Transfer';
import { defineField, defineType } from 'sanity';
import { matchesSchema } from '../../validation.js';

export const redirect = defineType({
  name: 'redirect',
  title: 'Redirect',
  type: 'document',
  icon: TransferIcon,
  fields: [
    defineField({
      name: 'source',
      title: 'From',
      description: 'A path on this site, such as /old-pricing.',
      type: 'string',
      validation: (rule) =>
        rule
          .required()
          .regex(/^\/(?!\/)/, { name: 'root-relative path' })
          .error('Start with a single /'),
    }),
    defineField({
      name: 'destination',
      title: 'To',
      type: 'string',
      validation: (rule) =>
        rule
          .required()
          .custom(matchesSchema(hrefSchema, 'Use a path like /pricing or an http(s) URL')),
    }),
    defineField({
      name: 'permanent',
      description:
        'Permanent (308) for moved pages, so search engines update. Off for temporary (307).',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {
    select: { source: 'source', destination: 'destination', permanent: 'permanent' },
    prepare: ({ source, destination, permanent }) => ({
      title: `${source} → ${destination}`,
      subtitle: permanent ? 'Permanent' : 'Temporary',
    }),
  },
});
