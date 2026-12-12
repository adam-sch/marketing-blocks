import type { Image, Media } from '@marketing-blocks/content';
import { compact, type Draft, opt } from './common.js';

/** The image projection from `queries.ts`. */
export interface SanityImageResult {
  url: string | null;
  dimensions: { width: number | null; height: number | null } | null;
  lqip: string | null;
  crop: { top?: number; bottom?: number; left?: number; right?: number } | null;
  alt: string | null;
  decorative: boolean | null;
}

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Converts a Studio crop (fractions of each edge) to a pixel rectangle, or `undefined` if uncropped. */
export function cropRect(
  crop: SanityImageResult['crop'],
  width: number,
  height: number,
): Rect | undefined {
  const { top = 0, bottom = 0, left = 0, right = 0 } = crop ?? {};
  if (top === 0 && bottom === 0 && left === 0 && right === 0) return undefined;
  const x = Math.round(left * width);
  const y = Math.round(top * height);
  return {
    left: x,
    top: y,
    width: Math.max(1, Math.round((1 - left - right) * width)),
    height: Math.max(1, Math.round((1 - top - bottom) * height)),
  };
}

/**
 * Maps a Sanity image to the normalized `Image`. A Studio crop becomes a
 * `rect` parameter on the CDN URL, and the intrinsic size shrinks to match,
 * so the site still reserves the right space. Returns `undefined` when no
 * file is uploaded.
 */
export function mapImage(image: SanityImageResult | null | undefined): Draft<Image> | undefined {
  if (!image?.url) return undefined;
  const width = opt(image.dimensions?.width);
  const height = opt(image.dimensions?.height);
  const rect = width && height ? cropRect(image.crop, width, height) : undefined;
  return compact({
    src: rect
      ? `${image.url}?rect=${rect.left},${rect.top},${rect.width},${rect.height}`
      : image.url,
    alt: image.decorative ? '' : opt(image.alt),
    width: rect?.width ?? width,
    height: rect?.height ?? height,
    blurDataUrl: opt(image.lqip),
  });
}

/** The media projection from `queries.ts`. */
export interface SanityMediaResult {
  kind: string | null;
  image: SanityImageResult | null;
  video: {
    src: string | null;
    title: string | null;
    width: number | null;
    height: number | null;
    poster: SanityImageResult | null;
    captions: { src: string | null; srcLang: string | null; label: string | null }[] | null;
  } | null;
  lottie: {
    src: string | null;
    label: string | null;
    loop: boolean | null;
    autoplay: boolean | null;
    poster: SanityImageResult | null;
  } | null;
}

export function mapMedia(media: SanityMediaResult | null | undefined): Draft<Media> | undefined {
  if (!media) return undefined;
  switch (media.kind) {
    case 'image': {
      const image = mapImage(media.image);
      return image ? { kind: 'image', ...image } : undefined;
    }
    case 'video': {
      const { video } = media;
      if (!video?.src) return undefined;
      return compact({
        kind: 'video' as const,
        src: video.src,
        title: opt(video.title),
        width: opt(video.width),
        height: opt(video.height),
        poster: mapImage(video.poster),
        captions: video.captions?.length
          ? video.captions.map((track) =>
              compact({
                src: opt(track.src),
                srcLang: opt(track.srcLang),
                label: opt(track.label),
              }),
            )
          : undefined,
      });
    }
    case 'lottie': {
      const { lottie } = media;
      if (!lottie?.src) return undefined;
      return compact({
        kind: 'lottie' as const,
        src: lottie.src,
        // An empty label marks the animation as decorative.
        label: lottie.label ?? '',
        loop: lottie.loop ?? false,
        autoplay: lottie.autoplay ?? false,
        poster: mapImage(lottie.poster),
      });
    }
    default:
      return undefined;
  }
}
