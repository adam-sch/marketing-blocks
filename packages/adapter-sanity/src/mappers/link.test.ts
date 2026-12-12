import { describe, expect, it } from 'vitest';
import { mapLink, resolveHref } from './link.js';

const context = { homePageId: 'page-home' };

describe('resolveHref', () => {
  it('points page references at their path, and the home page at /', () => {
    expect(
      resolveHref({ href: null, page: { _id: 'page-a', slug: 'solutions/security' } }, context),
    ).toBe('/solutions/security');
    expect(resolveHref({ href: null, page: { _id: 'page-home', slug: 'home' } }, context)).toBe(
      '/',
    );
  });

  it('prefers the page over a stale URL, and falls back to the URL', () => {
    expect(resolveHref({ href: '/old', page: { _id: 'page-a', slug: 'new' } }, context)).toBe(
      '/new',
    );
    expect(resolveHref({ href: '#plans', page: null }, context)).toBe('#plans');
  });

  it('is undefined for a reference to a page without a slug', () => {
    expect(
      resolveHref({ href: null, page: { _id: 'page-a', slug: null } }, context),
    ).toBeUndefined();
  });
});

describe('mapLink', () => {
  it('maps label and href, and passes through a missing link', () => {
    expect(mapLink({ label: 'Docs', href: '/docs', page: null }, context)).toEqual({
      label: 'Docs',
      href: '/docs',
    });
    expect(mapLink(null, context)).toBeUndefined();
  });
});
