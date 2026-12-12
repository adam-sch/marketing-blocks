import { ThListIcon } from '@sanity/icons/ThList';
import { defineArrayMember, defineField } from 'sanity';
import { defineBlock, headingPreview } from './define-block.js';

export const resourceListBlock = defineBlock({
  type: 'resourceList',
  title: 'Resource list',
  icon: ThListIcon,
  fields: [
    defineField({ name: 'heading', type: 'string' }),
    defineField({ name: 'intro', type: 'text', rows: 2 }),
    defineField({
      name: 'typeFilters',
      title: 'Type filter options',
      description: 'Leave empty to hide the type filter.',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'resourceType' }] })],
    }),
    defineField({
      name: 'topicFilters',
      title: 'Topic filter options',
      description: 'Leave empty to hide the topic filter.',
      type: 'array',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'topic' }] })],
    }),
    defineField({ name: 'showSearch', type: 'boolean', initialValue: true }),
    defineField({
      name: 'pageSize',
      title: 'Results per page',
      type: 'number',
      initialValue: 9,
      validation: (rule) => rule.required().integer().min(1).max(48),
    }),
  ],
  preview: headingPreview('Resource list'),
});
