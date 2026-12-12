import { slugSegmentSchema } from '@marketing-blocks/content';
import { TagIcon } from '@sanity/icons/Tag';
import { TagsIcon } from '@sanity/icons/Tags';
import type { ComponentType } from 'react';
import { defineField, defineType } from 'sanity';

function defineTaxonomy(name: string, title: string, icon: ComponentType) {
  return defineType({
    name,
    title,
    type: 'document',
    icon,
    fields: [
      defineField({
        name: 'label',
        type: 'string',
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: 'slug',
        description: 'Used in filter URLs, such as ?topic=security.',
        type: 'slug',
        options: { source: 'label' },
        validation: (rule) =>
          rule
            .required()
            .custom((slug: { current?: string } | undefined) =>
              slug?.current && !slugSegmentSchema.safeParse(slug.current).success
                ? 'Use lowercase words separated by hyphens'
                : true,
            ),
      }),
    ],
    preview: { select: { title: 'label', subtitle: 'slug.current' } },
  });
}

export const resourceType = defineTaxonomy('resourceType', 'Resource type', TagIcon);
export const topic = defineTaxonomy('topic', 'Topic', TagsIcon);
