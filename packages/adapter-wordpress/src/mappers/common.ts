import type { Image, Seo, TaxonomyTerm } from '@marketing-blocks/content';
import type { WpMediaItem, WpSeo, WpTerm } from '../types.js';

/**
 * What a mapper returns before validation: the normalized shape, with every
 * field allowed to be missing. The mappers pass gaps through instead of
 * inventing values, so the Zod schemas in `@marketing-blocks/content` report
 * them.
 */
export type Draft<T> = T extends (infer U)[]
  ? Draft<U>[]
  : T extends object
    ? { [K in keyof T]?: Draft<T[K]> }
    : T;

/** Turns `null` into `undefined`, which is what optional normalized fields use. */
export function opt<T>(value: T | null | undefined): T | undefined {
  return value ?? undefined;
}

/** Like `opt`, and also treats an empty or blank string as missing. */
export function optText(value: string | null | undefined): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value : undefined;
}

/** Drops keys whose value is `undefined`, so mapped objects match the normalized shape exactly. */
export function compact<T extends object>(object: T): T {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined)) as T;
}

/**
 * Parses an object or array attribute. WPGraphQL Content Blocks returns them
 * as JSON strings; a malformed one comes back as `undefined` and fails
 * validation as a missing field.
 */
export function parseJson(value: unknown): unknown {
  if (typeof value !== 'string') return value ?? undefined;
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** A media library item, as returned for featured images and SEO images. */
export function mapMediaItem(item: WpMediaItem | null | undefined): Draft<Image> | undefined {
  if (!item) return undefined;
  return compact({
    src: opt(item.sourceUrl),
    alt: item.altText ?? '',
    width: opt(item.mediaDetails?.width),
    height: opt(item.mediaDetails?.height),
  });
}

export function mapSeo(seo: WpSeo | null | undefined): Draft<Seo> {
  if (!seo) return {};
  return compact({
    title: optText(seo.title),
    description: optText(seo.description),
    canonicalUrl: optText(seo.canonicalUrl),
    noIndex: seo.noIndex ? true : undefined,
    ogImage: mapMediaItem(seo.ogImage),
  });
}

export function mapTerm(term: WpTerm | null | undefined): Draft<TaxonomyTerm> | undefined {
  if (!term) return undefined;
  return compact({ slug: opt(term.slug), label: opt(term.name) });
}
