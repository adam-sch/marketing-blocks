import type { Link } from '@marketing-blocks/content';
import { compact, type Draft, type MapContext, opt } from './common.js';

/** The link projection from `queries.ts`. */
export interface SanityLinkResult {
  label: string | null;
  href: string | null;
  page: { _id: string; slug: string | null } | null;
}

/**
 * Resolves a link's URL: a page reference becomes the page's path (`/` for
 * the home page), and anything else uses the URL the editor typed.
 */
export function resolveHref(
  link: Pick<SanityLinkResult, 'href' | 'page'>,
  context: MapContext,
): string | undefined {
  if (link.page) {
    if (link.page._id === context.homePageId) return '/';
    return link.page.slug ? `/${link.page.slug}` : undefined;
  }
  return opt(link.href);
}

export function mapLink(
  link: SanityLinkResult | null | undefined,
  context: MapContext,
): Draft<Link> | undefined {
  if (!link) return undefined;
  return compact({ label: opt(link.label), href: resolveHref(link, context) });
}
