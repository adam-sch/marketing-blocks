import { getPagePath } from '@marketing-blocks/adapter-wordpress';
import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { safeEqual } from '@/lib/revalidate-wordpress';
import { wordpressFetch } from '@/lib/wordpress';

/*
 * WordPress's Preview button opens this route (the acme-blocks plugin rewrites
 * the preview link) with the shared preview secret and the page's id. It
 * checks the secret, turns on draft mode, and redirects to the page's path.
 */
export async function GET(request: Request) {
  // Runs per request: the answer depends on the secret in the URL.
  await connection();
  const secret = process.env.WORDPRESS_PREVIEW_SECRET;
  if (process.env.CMS !== 'wordpress' || !secret) {
    return new Response('Draft mode needs CMS=wordpress and WORDPRESS_PREVIEW_SECRET.', {
      status: 404,
    });
  }

  const params = new URL(request.url).searchParams;
  if (!safeEqual(params.get('secret') ?? '', secret)) {
    return new Response('Invalid preview secret.', { status: 401 });
  }
  const id = Number(params.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return new Response('Missing page id.', { status: 400 });
  }

  const path = await getPagePath(wordpressFetch(), id);
  if (!path) {
    return new Response('That page has no address yet. Publish it once to preview changes.', {
      status: 404,
    });
  }
  (await draftMode()).enable();
  redirect(path);
}
