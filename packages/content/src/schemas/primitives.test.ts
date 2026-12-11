import { describe, expect, it } from 'vitest';
import {
  assetUrlSchema,
  hrefSchema,
  imageSchema,
  mediaSchema,
  pageSlugSchema,
} from './primitives.js';

describe('hrefSchema', () => {
  it.each([
    '/pricing',
    '/resources?type=webinar',
    '#plans',
    '?page=2',
    'https://acme-cloud.example/docs',
    'http://localhost:3000',
    'mailto:sales@acme-cloud.example',
    'tel:+15555550100',
  ])('accepts %s', (href) => {
    expect(hrefSchema.safeParse(href).success).toBe(true);
  });

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    ' javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    '//evil.example/path',
    'pricing',
    '',
  ])('rejects %j', (href) => {
    expect(hrefSchema.safeParse(href).success).toBe(false);
  });

  it('trims surrounding whitespace', () => {
    expect(hrefSchema.parse('  /pricing ')).toBe('/pricing');
  });
});

describe('assetUrlSchema', () => {
  it('accepts absolute and root-relative URLs only', () => {
    expect(assetUrlSchema.safeParse('https://cdn.example/a.png').success).toBe(true);
    expect(assetUrlSchema.safeParse('/fixtures/a.svg').success).toBe(true);
    expect(assetUrlSchema.safeParse('//cdn.example/a.png').success).toBe(false);
    expect(assetUrlSchema.safeParse('a.png').success).toBe(false);
  });
});

describe('pageSlugSchema', () => {
  it.each(['', 'pricing', 'solutions/security', 'a-b/c-d/e'])('accepts %j', (slug) => {
    expect(pageSlugSchema.safeParse(slug).success).toBe(true);
  });

  it.each(['/pricing', 'pricing/', 'Pricing', 'a//b', 'a b', '-a'])('rejects %j', (slug) => {
    expect(pageSlugSchema.safeParse(slug).success).toBe(false);
  });
});

describe('imageSchema', () => {
  const image = { src: '/a.png', alt: 'A chart', width: 640, height: 360 };

  it('requires intrinsic dimensions so images can reserve space', () => {
    expect(imageSchema.safeParse(image).success).toBe(true);
    expect(imageSchema.safeParse({ ...image, width: undefined }).success).toBe(false);
    expect(imageSchema.safeParse({ ...image, height: 0 }).success).toBe(false);
    expect(imageSchema.safeParse({ ...image, width: 10.5 }).success).toBe(false);
  });

  it('allows an empty alt for decorative images but requires the field', () => {
    expect(imageSchema.safeParse({ ...image, alt: '' }).success).toBe(true);
    const { alt: _alt, ...withoutAlt } = image;
    expect(imageSchema.safeParse(withoutAlt).success).toBe(false);
  });
});

describe('mediaSchema', () => {
  it('discriminates on kind', () => {
    const image = mediaSchema.parse({
      kind: 'image',
      src: '/a.png',
      alt: '',
      width: 1,
      height: 1,
    });
    expect(image.kind).toBe('image');

    const result = mediaSchema.safeParse({ kind: 'gif', src: '/a.gif' });
    expect(result.success).toBe(false);
  });

  it('requires a poster for Lottie so reduced-motion users get a still frame', () => {
    const result = mediaSchema.safeParse({
      kind: 'lottie',
      src: '/a.json',
      label: '',
      loop: true,
      autoplay: true,
    });
    expect(result.success).toBe(false);
  });
});
