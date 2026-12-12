import { DoubleQuoteIcon } from '@sanity/icons/DoubleQuote';
import { defineField } from 'sanity';
import { defineBlock } from './define-block.js';

export const quoteBlock = defineBlock({
  type: 'quote',
  title: 'Quote',
  icon: DoubleQuoteIcon,
  fields: [
    defineField({ name: 'quote', type: 'text', rows: 4, validation: (rule) => rule.required() }),
    defineField({ name: 'name', type: 'string', validation: (rule) => rule.required() }),
    defineField({ name: 'role', type: 'string' }),
    defineField({ name: 'company', type: 'string' }),
    defineField({ name: 'avatar', type: 'accessibleImage' }),
  ],
  preview: {
    select: { quote: 'quote', name: 'name', media: 'avatar' },
    prepare: ({ quote, name, media }) => ({ title: quote, subtitle: `Quote · ${name}`, media }),
  },
});
