import { blockTypes } from '@marketing-blocks/content';
import { describe, expect, it } from 'vitest';
import { blockSchemaTypes } from './blocks/index.js';
import { slugifyPath } from './documents/page.js';
import { blockSchemaName, schemaTypes, singletons } from './index.js';

describe('block schema types', () => {
  it('has one Sanity object type for every normalized block type', () => {
    expect(blockSchemaTypes.map((type) => type.name).toSorted()).toEqual(
      blockTypes.map(blockSchemaName).toSorted(),
    );
  });

  it('gives every block an optional anchor field', () => {
    for (const type of blockSchemaTypes) {
      expect(type.fields.at(-1)?.name, type.name).toBe('anchor');
    }
  });

  it('allows every block type in the page blocks array', () => {
    const page = schemaTypes.find((type) => type.name === 'page');
    const blocks =
      page && 'fields' in page ? page.fields.find((f) => f.name === 'blocks') : undefined;
    const allowed =
      (blocks && 'of' in blocks ? blocks.of : undefined)?.map((member) => member.type) ?? [];
    expect(allowed.toSorted()).toEqual(blockTypes.map(blockSchemaName).toSorted());
  });
});

describe('schema type names', () => {
  it('are unique', () => {
    const names = schemaTypes.map((type) => type.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('include every singleton', () => {
    const names = schemaTypes.map((type) => type.name);
    for (const singleton of Object.keys(singletons)) {
      expect(names).toContain(singleton);
    }
  });
});

describe('slugifyPath', () => {
  it.each([
    ['Pricing', 'pricing'],
    ['Solutions/Security', 'solutions/security'],
    ['  Café & Bar  ', 'cafe-bar'],
    ['/leading/and//double/', 'leading/and/double'],
    ['Platform: Deploys!', 'platform-deploys'],
  ])('turns %j into %j', (input, expected) => {
    expect(slugifyPath(input)).toBe(expected);
  });
});
