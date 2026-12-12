import { ImagesIcon } from '@sanity/icons/Images';
import { defineArrayMember, defineField } from 'sanity';
import { defineBlock } from './define-block.js';

export const logoWallBlock = defineBlock({
  type: 'logoWall',
  title: 'Logo wall',
  icon: ImagesIcon,
  fields: [
    defineField({ name: 'heading', type: 'string' }),
    defineField({
      name: 'logos',
      description: 'Use the company name as each logo’s alt text.',
      type: 'array',
      of: [defineArrayMember({ type: 'accessibleImage' })],
      options: { layout: 'grid' },
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'marquee',
      description: 'Scroll the logos sideways. Visitors get a pause button.',
      type: 'boolean',
      initialValue: false,
    }),
  ],
  preview: {
    select: { heading: 'heading', logos: 'logos', media: 'logos.0' },
    prepare: ({ heading, logos, media }) => ({
      title: heading ?? 'Logo wall',
      subtitle: `Logo wall · ${Array.isArray(logos) ? logos.length : 0} logos`,
      media,
    }),
  },
});
