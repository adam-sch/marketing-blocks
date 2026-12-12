import { SANITY_CACHE_TAG } from '@marketing-blocks/adapter-sanity';
import { revalidateTag } from 'next/cache';
import { handleRevalidate } from '@/lib/revalidate';

/*
 * Sanity webhook target. Configure a webhook on the dataset that POSTs to
 * /api/revalidate on create, update, and delete, with the projection
 * `{_type, _id}` and a secret matching SANITY_REVALIDATE_SECRET.
 */
export function POST(request: Request) {
  return handleRevalidate(request, {
    secret: process.env.SANITY_REVALIDATE_SECRET,
    // Expire now, so the next request after a publish renders fresh content.
    revalidate: (tag) => revalidateTag(tag, { expire: 0 }),
    tag: SANITY_CACHE_TAG,
  });
}
