import { ImageIcon } from '@sanity/icons/Image';
import { defineField } from 'sanity';
import { defineBlock } from './define-block.js';

export const mediaBlock = defineBlock({
  type: 'media',
  title: 'Media',
  icon: ImageIcon,
  fields: [
    defineField({ name: 'media', type: 'media', validation: (rule) => rule.required() }),
    defineField({ name: 'caption', type: 'string' }),
  ],
  preview: {
    select: { caption: 'caption', kind: 'media.kind', image: 'media.image' },
    prepare: ({ caption, kind, image }) => ({
      title: caption ?? 'Media',
      subtitle: `Media · ${kind ?? 'image'}`,
      media: image,
    }),
  },
});
