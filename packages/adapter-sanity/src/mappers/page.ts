import type { Page, Seo } from '@marketing-blocks/content';
import type { PageQueryResult, PageSlugsQueryResult } from '../sanity.types.js';
import { mapBlock } from './blocks.js';
import { compact, type Draft, type MapContext, mapArray, opt } from './common.js';
import { mapImage, type SanityImageResult } from './image.js';

export interface SanitySeoResult {
  title: string | null;
  description: string | null;
  canonicalUrl: string | null;
  noIndex: boolean | null;
  ogImage: SanityImageResult | null;
}

export function mapSeo(seo: SanitySeoResult | null | undefined): Draft<Seo> {
  if (!seo) return {};
  return compact({
    title: opt(seo.title),
    description: opt(seo.description),
    canonicalUrl: opt(seo.canonicalUrl),
    // Unset and false mean the same thing; only an explicit opt-out is kept.
    noIndex: seo.noIndex ? true : undefined,
    ogImage: mapImage(seo.ogImage),
  });
}

/** Maps `pageQuery`'s result. Returns `null` when no page matched. */
export function mapPage(result: PageQueryResult): Draft<Page> | null {
  const { page, homePageId } = result;
  if (!page) return null;
  const context: MapContext = { homePageId };
  return {
    id: page._id,
    slug: page._id === homePageId ? '' : opt(page.slug),
    title: opt(page.title),
    seo: mapSeo(page.seo),
    blocks: mapArray(page.blocks, (block) => mapBlock(block, context)),
  };
}

/** Maps `pageSlugsQuery`'s result to normalized slugs, with `''` for the home page. */
export function mapPageSlugs(result: PageSlugsQueryResult): string[] {
  return result.pages.map((page) => (page._id === result.homePageId ? '' : (page.slug ?? '')));
}
