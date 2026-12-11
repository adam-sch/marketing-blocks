import { acmeContent } from '@marketing-blocks/content/fixtures';
import { parse } from '@wordpress/block-serialization-default-parser';
import { describe, expect, it } from 'vitest';
import { inlineToHtml, serializeAttributes, toSeedPlan } from './to-wordpress.ts';

const plan = toSeedPlan(acmeContent);

interface ParsedBlock {
  blockName: string | null;
  attrs: Record<string, unknown>;
  innerBlocks: ParsedBlock[];
}

const named = (blocks: ParsedBlock[]): ParsedBlock[] =>
  blocks.filter((block) => block.blockName !== null);

describe('toSeedPlan', () => {
  it('writes one top-level Acme block per normalized block', () => {
    for (const page of acmeContent.pages) {
      const planned = plan.pages.find((p) => p.title === page.title);
      const blocks = named(parse(planned?.content ?? '') as ParsedBlock[]);
      expect(blocks.map((block) => block.blockName)).toEqual(
        page.blocks.map(
          (block) => `acme/${block.type.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
        ),
      );
    }
  });

  it('keeps attributes intact through the block parser', () => {
    const pricing = acmeContent.pages
      .flatMap((page) => page.blocks)
      .find((b) => b.type === 'pricing');
    const content = plan.pages.map((page) => page.content).join('\n');
    const parsed = named(parse(content) as ParsedBlock[]).find(
      (b) => b.blockName === 'acme/pricing',
    );
    expect(parsed?.attrs.tiers).toEqual(pricing?.type === 'pricing' ? pricing.tiers : undefined);
  });

  it('refers to every asset through a placeholder, listed once', () => {
    const text =
      JSON.stringify(plan.pages) + JSON.stringify(plan.resources) + JSON.stringify(plan.options);
    const used = new Set([...text.matchAll(/@@(?:id|url):([^@]+)@@/g)].map((match) => match[1]));
    expect([...used].toSorted()).toEqual(plan.attachments.map((a) => a.src).toSorted());
    expect(text).not.toContain('/fixtures/hero-dashboard.svg"');
  });

  it('gives the home page a slug and marks it', () => {
    expect(plan.pages.filter((page) => page.isHome).map((page) => page.slug)).toEqual(['home']);
  });

  it('nests FAQ answers as core blocks inside FAQ items', () => {
    const content = plan.pages.map((page) => page.content).join('\n');
    const faq = named(parse(content) as ParsedBlock[]).find((b) => b.blockName === 'acme/faq');
    const item = faq?.innerBlocks[0];
    expect(item?.blockName).toBe('acme/faq-item');
    expect(named(item?.innerBlocks ?? []).map((b) => b.blockName)).toContain('core/paragraph');
  });
});

describe('serializeAttributes', () => {
  it('escapes what would end a block comment or break HTML', () => {
    const json = serializeAttributes({ text: 'a -- b <c> & "d"' });
    expect(json).not.toMatch(/--|<|>|&/);
    expect(JSON.parse(json)).toEqual({ text: 'a -- b <c> & "d"' });
  });
});

describe('inlineToHtml', () => {
  it('writes marks, links, line breaks, and escapes text', () => {
    expect(
      inlineToHtml([
        { type: 'text', text: 'a<b', marks: ['bold', 'italic'] },
        { type: 'lineBreak' },
        { type: 'link', href: '/x?a=1&b=2', children: [{ type: 'text', text: 'go' }] },
      ]),
    ).toBe('<strong><em>a&lt;b</em></strong><br><a href="/x?a=1&amp;b=2">go</a>');
  });
});
