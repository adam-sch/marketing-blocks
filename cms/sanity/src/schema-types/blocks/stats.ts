import { BarChartIcon } from '@sanity/icons/BarChart';
import { defineArrayMember, defineField } from 'sanity';
import { defineBlock, headingPreview } from './define-block.js';

export const statsBlock = defineBlock({
  type: 'stats',
  title: 'Stats',
  icon: BarChartIcon,
  fields: [
    defineField({ name: 'heading', type: 'string' }),
    defineField({
      name: 'items',
      type: 'array',
      validation: (rule) => rule.required().min(1).max(6),
      of: [
        defineArrayMember({
          name: 'statItem',
          type: 'object',
          fields: [
            defineField({
              name: 'value',
              description: 'As displayed, such as 99.95% or 3x.',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({ name: 'label', type: 'string', validation: (rule) => rule.required() }),
            defineField({
              name: 'footnote',
              description: 'Source or context for the figure.',
              type: 'string',
            }),
          ],
          preview: { select: { title: 'value', subtitle: 'label' } },
        }),
      ],
    }),
  ],
  preview: headingPreview('Stats'),
});
