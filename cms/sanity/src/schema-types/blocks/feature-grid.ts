import { featureIconNames } from '@marketing-blocks/content';
import { ThLargeIcon } from '@sanity/icons/ThLarge';
import { defineArrayMember, defineField } from 'sanity';
import { defineBlock, headingPreview } from './define-block.js';

export const featureGridBlock = defineBlock({
  type: 'featureGrid',
  title: 'Feature grid',
  icon: ThLargeIcon,
  fields: [
    defineField({ name: 'heading', type: 'string' }),
    defineField({ name: 'intro', type: 'text', rows: 2 }),
    defineField({
      name: 'columns',
      type: 'number',
      options: { list: [2, 3, 4], layout: 'radio', direction: 'horizontal' },
      initialValue: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'items',
      type: 'array',
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          name: 'featureItem',
          type: 'object',
          fields: [
            defineField({
              name: 'icon',
              type: 'string',
              options: { list: [...featureIconNames] },
            }),
            defineField({ name: 'title', type: 'string', validation: (rule) => rule.required() }),
            defineField({
              name: 'text',
              type: 'text',
              rows: 2,
              validation: (rule) => rule.required(),
            }),
            defineField({ name: 'link', type: 'link' }),
          ],
          preview: { select: { title: 'title', subtitle: 'text' } },
        }),
      ],
    }),
  ],
  preview: headingPreview('Feature grid'),
});
