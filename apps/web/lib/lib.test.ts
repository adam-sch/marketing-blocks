import {
  homePage,
  kitchenSinkPage,
  resourcesPage,
  siteSettings,
} from '@marketing-blocks/content/fixtures';
import { describe, expect, it, vi } from 'vitest';
import { isInternalHref } from './block-components';
import { resolveCms } from './cms';
import imageLoader from './image-loader';
import { pageMetadata } from './metadata';
import { pageSegments, pathForSlug, slugFromParams } from './page-segments';
import { findRedirect, memoizeWithTtl, normalizePath } from './redirects';
import { decodeResourceQuery, resourceQueryRewrite } from './resource-query-route';

describe('resolveCms', () => {
  it('defaults to the sample content', () => {
    expect(resolveCms(undefined)).toBe('memory');
    expect(resolveCms(' ')).toBe('memory');
  });

  it('accepts known names and rejects others', () => {
    expect(resolveCms('sanity')).toBe('sanity');
    expect(resolveCms('wordpress')).toBe('wordpress');
    expect(() => resolveCms('contentful')).toThrow('Unknown CMS "contentful"');
  });
});

describe('imageLoader', () => {
  it('asks the Sanity CDN for the requested width in a modern format', () => {
    expect(
      imageLoader({
        src: 'https://cdn.sanity.io/images/p/d/a-800x600.jpg?rect=0,0,400,300',
        width: 640,
        quality: 80,
      }),
    ).toBe(
      'https://cdn.sanity.io/images/p/d/a-800x600.jpg?rect=0%2C0%2C400%2C300&w=640&q=80&fit=max&auto=format',
    );
  });

  it('serves SVGs and other URLs unchanged', () => {
    expect(
      imageLoader({ src: 'https://cdn.sanity.io/images/p/d/logo-200x64.svg', width: 640 }),
    ).toBe('https://cdn.sanity.io/images/p/d/logo-200x64.svg');
    expect(imageLoader({ src: '/fixtures/hero-dashboard.svg', width: 640 })).toBe(
      '/fixtures/hero-dashboard.svg',
    );
  });
});

describe('isInternalHref', () => {
  it.each([
    ['/pricing', true],
    ['/signup?plan=team', true],
    ['//evil.example', false],
    ['#plans', false],
    ['https://acme-cloud.example', false],
    ['mailto:sales@acme-cloud.example', false],
  ])('%s → %s', (href, expected) => {
    expect(isInternalHref(href)).toBe(expected);
  });
});

describe('pageSegments', () => {
  it('keeps a page without resource lists in one static segment', () => {
    expect(pageSegments(homePage.blocks)).toEqual([
      { kind: 'static', blocks: homePage.blocks, firstIndex: 0 },
    ]);
  });

  it('splits resource lists out, keeping each block’s position', () => {
    const segments = pageSegments(kitchenSinkPage.blocks);
    const listIndex = kitchenSinkPage.blocks.findIndex((block) => block.type === 'resourceList');
    expect(segments.map((segment) => [segment.kind, segment.firstIndex])).toEqual([
      ['static', 0],
      ['resourceList', listIndex],
      ['static', listIndex + 1],
    ]);
    expect(segments.flatMap((s) => (s.kind === 'static' ? s.blocks : [s.block]))).toEqual(
      kitchenSinkPage.blocks,
    );
  });

  it('handles a page that ends with a resource list', () => {
    expect(pageSegments(resourcesPage.blocks).map((segment) => segment.kind)).toEqual([
      'static',
      'resourceList',
    ]);
  });
});

describe('slugs and paths', () => {
  it('joins catch-all segments into a slug', () => {
    expect(slugFromParams(undefined)).toBe('');
    expect(slugFromParams(['solutions', 'security'])).toBe('solutions/security');
    expect(slugFromParams(['caf%C3%A9'])).toBe('café');
  });

  it('turns a slug into a path', () => {
    expect(pathForSlug('')).toBe('/');
    expect(pathForSlug('pricing')).toBe('/pricing');
  });
});

describe('findRedirect', () => {
  const redirects = [
    { source: '/plans', destination: '/pricing', permanent: true },
    { source: '/', destination: '/home', permanent: false },
  ];

  it('matches the exact path, ignoring a trailing slash', () => {
    expect(findRedirect(redirects, '/plans')?.destination).toBe('/pricing');
    expect(findRedirect(redirects, '/plans/')?.destination).toBe('/pricing');
    expect(findRedirect(redirects, '/')?.destination).toBe('/home');
    expect(findRedirect(redirects, '/plans/team')).toBeUndefined();
  });
});

describe('memoizeWithTtl', () => {
  it('reuses a result until it expires, sharing concurrent loads', async () => {
    let time = 0;
    const load = vi.fn(async () => `v${load.mock.calls.length}`);
    const get = memoizeWithTtl(load, 1000, () => time);

    expect(await Promise.all([get(), get()])).toEqual(['v1', 'v1']);
    time = 999;
    expect(await get()).toBe('v1');
    time = 1000;
    expect(await get()).toBe('v2');
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('keeps serving the last result when a refresh fails', async () => {
    let time = 0;
    let fail = false;
    const get = memoizeWithTtl(
      async () => {
        if (fail) throw new Error('CMS down');
        return 'ok';
      },
      10,
      () => time,
    );
    expect(await get()).toBe('ok');
    fail = true;
    time = 20;
    expect(await get()).toBe('ok');
  });

  it('throws when the first load fails', async () => {
    const get = memoizeWithTtl(async () => Promise.reject(new Error('CMS down')), 10);
    await expect(get()).rejects.toThrow('CMS down');
  });
});

describe('pageMetadata', () => {
  it('uses the page SEO title as is, with a canonical path', () => {
    expect(pageMetadata(homePage, siteSettings)).toMatchObject({
      title: { absolute: homePage.seo.title },
      description: homePage.seo.description,
      alternates: { canonical: '/' },
    });
  });

  it('marks noindex pages and falls back to the default description', () => {
    expect(pageMetadata(kitchenSinkPage, siteSettings)).toMatchObject({
      robots: { index: false, follow: true },
      description: siteSettings.defaultSeo.description,
      alternates: { canonical: '/kitchen-sink' },
    });
  });

  it('falls back to the page title, which the layout suffixes with the site name', () => {
    const page = { ...resourcesPage, seo: {} };
    expect(pageMetadata(page, siteSettings).title).toBe('Resources');
  });
});

describe('resourceQueryRewrite', () => {
  const rewrite = (url: string) => {
    const { pathname, searchParams } = new URL(url, 'http://localhost');
    return resourceQueryRewrite(pathname, searchParams);
  };

  it('leaves requests without resource params alone', () => {
    expect(rewrite('/resources')).toBeUndefined();
    expect(rewrite('/resources?utm_source=news&q=')).toBeUndefined();
  });

  it('moves resource params into the path, dropping others', () => {
    const target = rewrite('/resources?utm_source=x&page=2&topic=security');
    expect(target).toMatch(/^\/resource-query\/[\w-]+\/resources$/);
    expect(decodeResourceQuery(target?.split('/')[2] ?? '')).toEqual({
      topic: 'security',
      page: '2',
    });
    expect(rewrite('/?q=zero')).toMatch(/^\/resource-query\/[\w-]+$/);
  });

  it('does not rewrite the target route again', () => {
    expect(rewrite('/resource-query/abc/resources?topic=y')).toBeUndefined();
  });

  it('round-trips through decodeResourceQuery', () => {
    const target = rewrite('/resources?q=a%26b+c&type=webinar') ?? '';
    const segment = target.split('/')[2] ?? '';
    expect(decodeResourceQuery(segment)).toEqual({ type: 'webinar', q: 'a&b c' });
  });
});

describe('normalizePath', () => {
  it('decodes and drops a trailing slash', () => {
    expect(normalizePath('/caf%C3%A9/')).toBe('/café');
    expect(normalizePath('/')).toBe('/');
  });

  it('keeps a malformed escape as is', () => {
    expect(normalizePath('/%E0%A4%A')).toBe('/%E0%A4%A');
  });
});
