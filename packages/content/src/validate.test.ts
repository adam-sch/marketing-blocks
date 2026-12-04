import { describe, expect, it, vi } from 'vitest';
import { homePage } from './fixtures/pages.js';
import {
  ContentValidationError,
  type InvalidBlock,
  parsePage,
  parseRedirects,
  parseSiteSettings,
} from './validate.js';

const brokenHero = { key: 'broken', type: 'hero', variant: 'split' }; // no heading
const unknownBlock = { key: 'mystery', type: 'carousel' };

function pageWith(blocks: unknown[]) {
  return { ...homePage, blocks };
}

describe('parsePage (strict, the default)', () => {
  it('returns a valid page unchanged', () => {
    expect(parsePage(homePage, { source: 'test' })).toEqual(homePage);
  });

  it('throws a ContentValidationError that names the source and the bad field', () => {
    const run = () => parsePage(pageWith([homePage.blocks[0], brokenHero]), { source: 'sanity' });
    expect(run).toThrow(ContentValidationError);
    expect(run).toThrow(/\[sanity\] Invalid page/);
    expect(run).toThrow(/blocks\[1\]\.heading/);
  });

  it('exposes the raw issues for logging', () => {
    try {
      parsePage(pageWith([unknownBlock]), { source: 'wordpress' });
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(ContentValidationError);
      const validation = error as ContentValidationError;
      expect(validation.source).toBe('wordpress');
      expect(validation.issues[0]?.path).toEqual(['blocks', 0, 'type']);
    }
  });
});

describe('parsePage (lenient)', () => {
  it('drops invalid blocks, keeps the rest, and reports each one', () => {
    const invalid: InvalidBlock[] = [];
    const page = parsePage(
      pageWith([homePage.blocks[0], brokenHero, unknownBlock, 'not a block', homePage.blocks[1]]),
      { source: 'sanity', strict: false, onInvalidBlock: (info) => invalid.push(info) },
    );

    expect(page.blocks.map((block) => block.key)).toEqual([
      homePage.blocks[0]?.key,
      homePage.blocks[1]?.key,
    ]);
    expect(invalid.map(({ index, type }) => ({ index, type }))).toEqual([
      { index: 1, type: 'hero' },
      { index: 2, type: 'carousel' },
      { index: 3, type: undefined },
    ]);
    expect(invalid[0]?.error.message).toMatch(/block 1 \(hero\) on page ""/);
  });

  it('works without a callback', () => {
    const page = parsePage(pageWith([brokenHero]), { source: 'sanity', strict: false });
    expect(page.blocks).toEqual([]);
  });

  it('still throws when page-level fields are invalid', () => {
    const onInvalidBlock = vi.fn();
    expect(() =>
      parsePage(
        { ...homePage, slug: '/not a slug' },
        { source: 'sanity', strict: false, onInvalidBlock },
      ),
    ).toThrow(ContentValidationError);
    expect(onInvalidBlock).not.toHaveBeenCalled();
  });
});

describe('other parsers', () => {
  it('validate site settings and redirects', () => {
    expect(() => parseSiteSettings({ siteName: 'x' }, { source: 'test' })).toThrow(
      /Invalid site settings/,
    );
    expect(() =>
      parseRedirects([{ source: 'old', destination: '/new', permanent: true }], {
        source: 'test',
      }),
    ).toThrow(/Invalid redirects/);
  });
});
