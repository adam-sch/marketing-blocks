import { LaunchIcon } from '@sanity/icons/Launch';
import { defineArrayMember, defineField } from 'sanity';
import { defineBlock, headingPreview } from './define-block.js';

export const ctaBlock = defineBlock({
  type: 'cta',
  title: 'Call to action',
  icon: LaunchIcon,
  fields: [
    defineField({ name: 'heading', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'text', type: 'text', rows: 2 }),
    defineField({
      name: 'buttons',
      description: 'The first button is styled as primary.',
      type: 'array',
      of: [defineArrayMember({ type: 'link' })],
      validation: (rule) => rule.required().min(1).max(2),
    }),
    defineField({
      name: 'background',
      type: 'string',
      options: {
        list: [
          { title: 'Plain', value: 'plain' },
          { title: 'Light band', value: 'band' },
          { title: 'Accent', value: 'accent' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'band',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: headingPreview('Call to action'),
});
