import type { Image } from '@marketing-blocks/content';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  DefaultImage,
  DefaultLink,
  defaultComponents,
  type LinkProps,
  resolveComponents,
} from './components.js';

const image: Image = { src: '/a.png', alt: 'A chart', width: 640, height: 360 };

function AppLink(props: LinkProps) {
  return <DefaultLink {...props} data-app-link="" />;
}

describe('DefaultImage', () => {
  it('lazy-loads by default and keeps intrinsic size to avoid layout shift', () => {
    const html = renderToStaticMarkup(<DefaultImage image={image} />);
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('width="640"');
    expect(html).toContain('height="360"');
    expect(html).toContain('alt="A chart"');
  });

  it('loads eagerly at high priority for the LCP image', () => {
    const html = renderToStaticMarkup(<DefaultImage image={image} priority />);
    expect(html).toContain('loading="eager"');
    expect(html).toContain('fetchPriority="high"');
  });

  it('keeps an empty alt for decorative images', () => {
    expect(renderToStaticMarkup(<DefaultImage image={{ ...image, alt: '' }} />)).toContain(
      'alt=""',
    );
  });
});

describe('resolveComponents', () => {
  it('returns the defaults when nothing is overridden', () => {
    expect(resolveComponents()).toBe(defaultComponents);
  });

  it('replaces only the components passed in', () => {
    const resolved = resolveComponents({ Link: AppLink });
    expect(resolved.Link).toBe(AppLink);
    expect(resolved.Image).toBe(DefaultImage);
  });
});
