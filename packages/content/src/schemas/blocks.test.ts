import { describe, expect, expectTypeOf, it } from 'vitest';
import { faqBlock, heroSplit, pricingBlock } from '../fixtures/blocks.js';
import { type Block, type BlockType, blockSchema, blockSchemas, blockTypes } from './blocks.js';

describe('blockSchema', () => {
  it('lists all twelve block types', () => {
    expect(blockTypes).toEqual([
      'hero',
      'logoWall',
      'featureGrid',
      'stats',
      'quote',
      'pricing',
      'resourceList',
      'cta',
      'faq',
      'richText',
      'media',
      'formEmbed',
    ]);
    expectTypeOf<BlockType>().toEqualTypeOf<
      | 'hero'
      | 'logoWall'
      | 'featureGrid'
      | 'stats'
      | 'quote'
      | 'pricing'
      | 'resourceList'
      | 'cta'
      | 'faq'
      | 'richText'
      | 'media'
      | 'formEmbed'
    >();
  });

  it('narrows on the type discriminator', () => {
    const block: Block = blockSchema.parse(heroSplit);
    if (block.type === 'hero') {
      expectTypeOf(block.variant).toEqualTypeOf<'split' | 'centered'>();
    }
    expect(block.type).toBe('hero');
  });

  it('rejects unknown block types', () => {
    const result = blockSchema.safeParse({ key: 'x', type: 'carousel' });
    expect(result.success).toBe(false);
  });

  it('requires a key on every block', () => {
    const { key: _key, ...withoutKey } = heroSplit;
    expect(blockSchema.safeParse(withoutKey).success).toBe(false);
  });

  it('keeps each per-type schema in sync with the union', () => {
    for (const type of blockTypes) {
      expect(blockSchemas[type].shape.type.value).toBe(type);
    }
  });
});

describe('heroBlockSchema', () => {
  it('rejects an empty heading and unknown variants', () => {
    expect(blockSchemas.hero.safeParse({ ...heroSplit, heading: '  ' }).success).toBe(false);
    expect(blockSchemas.hero.safeParse({ ...heroSplit, variant: 'left' }).success).toBe(false);
  });

  it('rejects unsafe CTA links', () => {
    const result = blockSchemas.hero.safeParse({
      ...heroSplit,
      primaryCta: { label: 'Go', href: 'javascript:alert(1)' },
    });
    expect(result.success).toBe(false);
  });
});

describe('featureGridBlockSchema', () => {
  it('only allows 2, 3, or 4 columns', () => {
    const base = {
      key: 'f',
      type: 'featureGrid',
      items: [{ title: 'A', text: 'B' }],
    };
    expect(blockSchemas.featureGrid.safeParse({ ...base, columns: 3 }).success).toBe(true);
    expect(blockSchemas.featureGrid.safeParse({ ...base, columns: 5 }).success).toBe(false);
    expect(blockSchemas.featureGrid.safeParse({ ...base, columns: 1 }).success).toBe(false);
  });

  it('rejects icons outside the known set', () => {
    const result = blockSchemas.featureGrid.safeParse({
      key: 'f',
      type: 'featureGrid',
      columns: 2,
      items: [{ icon: 'rocket', title: 'A', text: 'B' }],
    });
    expect(result.success).toBe(false);
  });
});

describe('pricingBlockSchema', () => {
  it('accepts fixed and custom prices', () => {
    expect(blockSchemas.pricing.safeParse(pricingBlock).success).toBe(true);
  });

  it('rejects negative prices and lowercase currency codes', () => {
    const [tier] = pricingBlock.tiers;
    const negative = {
      ...pricingBlock,
      tiers: [{ ...tier, price: { kind: 'fixed', monthly: -1, annual: 0 } }],
    };
    expect(blockSchemas.pricing.safeParse(negative).success).toBe(false);
    expect(blockSchemas.pricing.safeParse({ ...pricingBlock, currency: 'usd' }).success).toBe(
      false,
    );
  });

  it('allows at most four tiers', () => {
    const tiers = Array.from({ length: 5 }, () => pricingBlock.tiers[0]);
    expect(blockSchemas.pricing.safeParse({ ...pricingBlock, tiers }).success).toBe(false);
  });
});

describe('faqBlockSchema', () => {
  it('requires a non-empty rich-text answer', () => {
    const [item] = faqBlock.items;
    const result = blockSchemas.faq.safeParse({
      ...faqBlock,
      items: [{ ...item, answer: [] }],
    });
    expect(result.success).toBe(false);
  });
});
