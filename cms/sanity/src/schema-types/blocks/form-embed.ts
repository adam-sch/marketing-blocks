import { formProviders } from '@marketing-blocks/content';
import { EnvelopeIcon } from '@sanity/icons/Envelope';
import { defineField } from 'sanity';
import { defineBlock, headingPreview } from './define-block.js';

export const formEmbedBlock = defineBlock({
  type: 'formEmbed',
  title: 'Form embed',
  icon: EnvelopeIcon,
  fields: [
    defineField({ name: 'heading', type: 'string' }),
    defineField({ name: 'intro', type: 'text', rows: 2 }),
    defineField({
      name: 'provider',
      type: 'string',
      options: { list: [...formProviders], layout: 'radio', direction: 'horizontal' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'formId',
      title: 'Form ID',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: headingPreview('Form embed'),
});
