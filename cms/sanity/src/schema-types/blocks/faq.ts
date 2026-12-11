import { HelpCircleIcon } from '@sanity/icons/HelpCircle';
import { defineArrayMember, defineField } from 'sanity';
import { defineBlock, headingPreview } from './define-block.js';

export const faqBlock = defineBlock({
  type: 'faq',
  title: 'FAQ',
  icon: HelpCircleIcon,
  fields: [
    defineField({ name: 'heading', type: 'string' }),
    defineField({
      name: 'items',
      description: 'Also published as FAQPage structured data for search engines.',
      type: 'array',
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          name: 'faqItem',
          type: 'object',
          fields: [
            defineField({
              name: 'question',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'answer',
              type: 'richText',
              validation: (rule) => rule.required().min(1),
            }),
          ],
          preview: { select: { title: 'question' } },
        }),
      ],
    }),
  ],
  preview: headingPreview('FAQ'),
});
