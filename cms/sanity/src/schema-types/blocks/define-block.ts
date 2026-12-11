import { anchorSchema, type BlockType } from '@marketing-blocks/content';
import type { ComponentType } from 'react';
import { defineField, defineType, type FieldDefinition, type PreviewConfig } from 'sanity';
import { matchesSchema } from '../../validation.js';

/** Sanity type name for each normalized block type, such as `heroBlock` for `hero`. */
export type BlockSchemaName<T extends BlockType = BlockType> = `${T}Block`;

export function blockSchemaName<T extends BlockType>(type: T): BlockSchemaName<T> {
  return `${type}Block`;
}

interface BlockDefinition {
  type: BlockType;
  title: string;
  icon: ComponentType;
  fields: FieldDefinition[];
  preview?: PreviewConfig;
}

/**
 * Defines the object type for one page block. Every block gets an optional
 * anchor, so navigation can link to the section, such as `/pricing#plans`.
 */
export function defineBlock({ type, title, icon, fields, preview }: BlockDefinition) {
  return defineType({
    name: blockSchemaName(type),
    title,
    type: 'object',
    icon,
    fields: [
      ...fields,
      defineField({
        name: 'anchor',
        description: 'Optional id for in-page links, such as plans for /pricing#plans.',
        type: 'string',
        validation: (rule) =>
          rule.custom(matchesSchema(anchorSchema, 'Use lowercase letters, digits, and hyphens')),
      }),
    ],
    preview: preview ?? headingPreview(title),
  });
}

/** A standard preview: the block's heading, with the block's name underneath. */
export function headingPreview(title: string, field = 'heading'): PreviewConfig {
  return {
    select: { heading: field },
    prepare: ({ heading }) => ({ title: heading ?? title, subtitle: title }),
  };
}
