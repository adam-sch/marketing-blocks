import type { ImageLoaderProps } from 'next/image';

const SANITY_CDN = 'https://cdn.sanity.io/images/';

/**
 * Image loader for `next/image`. Raster images on Sanity's CDN are resized
 * and converted there (`w`, `q`, `auto=format`). SVGs and anything else,
 * including WordPress uploads, are served as they are.
 */
export default function imageLoader({ src, width, quality }: ImageLoaderProps): string {
  if (!src.startsWith(SANITY_CDN)) return src;
  const url = new URL(src);
  if (url.pathname.endsWith('.svg')) return src;
  url.searchParams.set('w', String(width));
  url.searchParams.set('q', String(quality ?? 75));
  url.searchParams.set('fit', 'max');
  url.searchParams.set('auto', 'format');
  return url.toString();
}
