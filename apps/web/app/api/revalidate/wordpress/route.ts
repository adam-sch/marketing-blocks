import { WORDPRESS_CACHE_TAG } from '@marketing-blocks/adapter-wordpress';
import { revalidateTag } from 'next/cache';
import { handleWordPressRevalidate } from '@/lib/revalidate-wordpress';

/*
 * Target for the acme-blocks WordPress plugin, which POSTs here when pages,
 * resources, redirects, menus, terms or site settings change. Set the same
 * secret in WordPress (Settings → Acme Cloud) and in WORDPRESS_REVALIDATE_SECRET.
 */
export function POST(request: Request) {
  return handleWordPressRevalidate(request, {
    secret: process.env.WORDPRESS_REVALIDATE_SECRET,
    // Expire now, so the next request after a publish renders fresh content.
    revalidate: (tag) => revalidateTag(tag, { expire: 0 }),
    tag: WORDPRESS_CACHE_TAG,
  });
}
