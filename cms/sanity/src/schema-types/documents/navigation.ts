import { MenuIcon } from '@sanity/icons/Menu';
import { defineArrayMember, defineField, defineType } from 'sanity';
import { linkFields } from '../objects/link.js';

/** Singleton: there is one document, with the id `navigation`. */
export const navigation = defineType({
  name: 'navigation',
  title: 'Navigation',
  type: 'document',
  icon: MenuIcon,
  fields: [
    defineField({
      name: 'primary',
      title: 'Main menu',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'navItem',
          type: 'object',
          fields: [
            ...linkFields,
            defineField({
              name: 'children',
              title: 'Submenu',
              type: 'array',
              of: [
                defineArrayMember({
                  name: 'navChild',
                  type: 'object',
                  fields: [...linkFields, defineField({ name: 'description', type: 'string' })],
                  preview: { select: { title: 'label', subtitle: 'description' } },
                }),
              ],
            }),
          ],
          preview: {
            select: { title: 'label', children: 'children' },
            prepare: ({ title, children }) => ({
              title,
              subtitle: Array.isArray(children) ? `${children.length} submenu links` : undefined,
            }),
          },
        }),
      ],
    }),
    defineField({ name: 'cta', title: 'Header button', type: 'link' }),
    defineField({
      name: 'footerColumns',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'footerColumn',
          type: 'object',
          fields: [
            defineField({ name: 'heading', type: 'string', validation: (rule) => rule.required() }),
            defineField({
              name: 'links',
              type: 'array',
              of: [defineArrayMember({ type: 'link' })],
            }),
          ],
          preview: { select: { title: 'heading' } },
        }),
      ],
    }),
    defineField({
      name: 'legal',
      title: 'Footer legal text',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { prepare: () => ({ title: 'Navigation' }) },
});
