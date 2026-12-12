import { ImageIcon } from '@sanity/icons/Image';
import { defineArrayMember, defineField, defineType } from 'sanity';

type MediaParent = { kind?: string } | undefined;
const unlessKind =
  (kind: string) =>
  ({ parent }: { parent?: unknown }) =>
    (parent as MediaParent)?.kind !== kind;
const requiredFor =
  (kind: string, message: string) => (value: unknown, context: { parent?: unknown }) =>
    (context.parent as MediaParent)?.kind !== kind || value ? true : message;

/** An image, a video, or a Lottie animation. Only the fields for the chosen kind are shown. */
export const media = defineType({
  name: 'media',
  title: 'Media',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'kind',
      type: 'string',
      options: {
        list: [
          { title: 'Image', value: 'image' },
          { title: 'Video', value: 'video' },
          { title: 'Lottie animation', value: 'lottie' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'image',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      type: 'accessibleImage',
      hidden: unlessKind('image'),
      validation: (rule) => rule.custom(requiredFor('image', 'Add an image')),
    }),
    defineField({
      name: 'video',
      type: 'object',
      hidden: unlessKind('video'),
      validation: (rule) => rule.custom(requiredFor('video', 'Add a video')),
      fields: [
        defineField({
          name: 'file',
          type: 'file',
          options: { accept: 'video/mp4,video/webm' },
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'title',
          description: 'The video’s accessible name.',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'width',
          description: 'Intrinsic width in pixels, so the player reserves its space.',
          type: 'number',
          validation: (rule) => rule.required().integer().positive(),
        }),
        defineField({
          name: 'height',
          type: 'number',
          validation: (rule) => rule.required().integer().positive(),
        }),
        defineField({ name: 'poster', type: 'accessibleImage' }),
        defineField({
          name: 'captions',
          type: 'array',
          of: [
            defineArrayMember({
              name: 'captionTrack',
              type: 'object',
              fields: [
                defineField({
                  name: 'file',
                  title: 'WebVTT file',
                  type: 'file',
                  options: { accept: '.vtt,text/vtt' },
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'srcLang',
                  title: 'Language code',
                  description: 'Such as en or de.',
                  type: 'string',
                  validation: (rule) => rule.required().min(2),
                }),
                defineField({
                  name: 'label',
                  description: 'Shown in the captions menu, such as English.',
                  type: 'string',
                  validation: (rule) => rule.required(),
                }),
              ],
              preview: { select: { title: 'label', subtitle: 'srcLang' } },
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: 'lottie',
      title: 'Lottie animation',
      type: 'object',
      hidden: unlessKind('lottie'),
      validation: (rule) => rule.custom(requiredFor('lottie', 'Add a Lottie animation')),
      fields: [
        defineField({
          name: 'file',
          title: 'Lottie JSON file',
          type: 'file',
          options: { accept: '.json,application/json' },
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'label',
          description: 'Describes the animation for screen readers. Leave empty if decorative.',
          type: 'string',
        }),
        defineField({ name: 'loop', type: 'boolean', initialValue: true }),
        defineField({ name: 'autoplay', type: 'boolean', initialValue: true }),
        defineField({
          name: 'poster',
          description: 'Static frame shown before the player loads and for reduced motion.',
          type: 'accessibleImage',
          validation: (rule) => rule.required(),
        }),
      ],
    }),
  ],
  preview: {
    select: { kind: 'kind', image: 'image', poster: 'video.poster', lottiePoster: 'lottie.poster' },
    prepare: ({ kind, image, poster, lottiePoster }) => ({
      title: kind === 'lottie' ? 'Lottie animation' : kind === 'video' ? 'Video' : 'Image',
      media: image ?? poster ?? lottiePoster,
    }),
  },
});
