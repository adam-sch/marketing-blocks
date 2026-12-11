import { defineField, defineType } from 'sanity';

/**
 * An image with alt text. Alt text is required unless the editor marks the
 * image as decorative, in which case the site renders `alt=""`.
 */
export const accessibleImage = defineType({
  name: 'accessibleImage',
  title: 'Image',
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Alt text',
      description: 'Describe what the image shows for people who can’t see it.',
      type: 'string',
      hidden: ({ parent }) => Boolean((parent as { decorative?: boolean } | undefined)?.decorative),
      validation: (rule) =>
        rule.custom((alt, context) => {
          const parent = context.parent as { asset?: unknown; decorative?: boolean } | undefined;
          if (!parent?.asset || parent.decorative) return true;
          return alt ? true : 'Add alt text, or mark the image as decorative';
        }),
    }),
    defineField({
      name: 'decorative',
      title: 'Decorative',
      description: 'Screen readers skip decorative images.',
      type: 'boolean',
      initialValue: false,
    }),
  ],
});
