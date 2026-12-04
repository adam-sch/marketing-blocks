import { faqBlock } from '@marketing-blocks/content/fixtures';
import { describe, expect, it } from 'vitest';
import { formatDate, formatPrice } from './format.js';
import { faqPageJsonLd, serializeJsonLd } from './json-ld.js';
import { pageWindow } from './page-window.js';

describe('formatPrice', () => {
  it('drops cents for whole amounts and keeps them otherwise', () => {
    expect(formatPrice(20, 'USD')).toBe('$20');
    expect(formatPrice(0, 'USD')).toBe('$0');
    expect(formatPrice(19.5, 'USD')).toBe('$19.50');
    expect(formatPrice(1200, 'EUR', 'de-DE')).toBe('1.200\u00a0€');
  });
});

describe('formatDate', () => {
  it('prints the same calendar day in every time zone', () => {
    expect(formatDate('2026-10-14')).toBe('Oct 14, 2026');
    expect(formatDate('2026-01-01')).toBe('Jan 1, 2026');
  });
});

describe('serializeJsonLd', () => {
  it('cannot be used to close the script tag', () => {
    const json = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(json).not.toContain('<');
    expect(json).not.toContain('>');
    expect(JSON.parse(json)).toEqual({ name: '</script><script>alert(1)</script>' });
  });

  it('escapes ampersands and line separators', () => {
    const text = `a & b${String.fromCharCode(0x2028)}c`;
    const json = serializeJsonLd({ text });
    expect(json).toBe('{"text":"a \\u0026 b\\u2028c"}');
    expect(JSON.parse(json)).toEqual({ text });
  });
});

describe('faqPageJsonLd', () => {
  it('builds a schema.org FAQPage with plain-text answers', () => {
    const data = faqPageJsonLd(faqBlock.items);
    expect(data).toMatchObject({ '@context': 'https://schema.org', '@type': 'FAQPage' });
    expect(data.mainEntity).toHaveLength(faqBlock.items.length);
    expect(data.mainEntity).toContainEqual({
      '@type': 'Question',
      name: 'Do you offer discounts for nonprofits?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Contact our sales team with details about your organization.',
      },
    });
  });
});

describe('pageWindow', () => {
  it('shows every page when there are seven or fewer', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('collapses distant pages into gaps', () => {
    expect(pageWindow(1, 20)).toEqual([1, 2, 'gap', 20]);
    expect(pageWindow(10, 20)).toEqual([1, 'gap', 9, 10, 11, 'gap', 20]);
    expect(pageWindow(20, 20)).toEqual([1, 'gap', 19, 20]);
  });

  it('shows a single skipped page instead of a gap', () => {
    expect(pageWindow(4, 20)).toEqual([1, 2, 3, 4, 5, 'gap', 20]);
  });
});
