import { RocketIcon } from '@sanity/icons/Rocket';
import { defineField } from 'sanity';
import { defineBlock, headingPreview } from './define-block.js';

export const heroBlock = defineBlock({
  type: 'hero',
  title: 'Hero',
  icon: RocketIcon,
  fields: [
    defineField({ name: 'eyebrow', type: 'string' }),
    defineField({
      name: 'heading',
      description: 'The page’s main heading (h1) when the hero is the first block.',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({ name: 'subheading', type: 'text', rows: 3 }),
    defineField({ name: 'primaryCta', title: 'Primary button', type: 'link' }),
    defineField({ name: 'secondaryCta', title: 'Secondary button', type: 'link' }),
    defineField({ name: 'media', type: 'media' }),
    defineField({
      name: 'variant',
      type: 'string',
      options: {
        list: [
          { title: 'Split: text beside media', value: 'split' },
          { title: 'Centered', value: 'centered' },
        ],
        layout: 'radio',
      },
      initialValue: 'split',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: headingPreview('Hero'),
});
