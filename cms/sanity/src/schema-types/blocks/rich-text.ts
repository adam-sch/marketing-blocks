import { BlockContentIcon } from '@sanity/icons/BlockContent';
import { defineField } from 'sanity';
import { defineBlock } from './define-block.js';

export const richTextBlock = defineBlock({
  type: 'richText',
  title: 'Rich text',
  icon: BlockContentIcon,
  fields: [
    defineField({
      name: 'content',
      type: 'richText',
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: { content: 'content' },
    prepare: ({ content }) => ({
      title: content?.find((node: { _type: string }) => node._type === 'block')?.children?.[0]
        ?.text,
      subtitle: 'Rich text',
    }),
  },
});
