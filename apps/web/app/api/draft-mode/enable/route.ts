import { createClient } from '@sanity/client';
import { connection } from 'next/server';
import { defineEnableDraftMode } from 'next-sanity/draft-mode';
import { sanityConfig } from '@/lib/sanity';

/*
 * The Presentation tool calls this with a short-lived secret it stored in the
 * dataset. defineEnableDraftMode checks the secret with the read token, sets
 * the draft-mode cookie, and redirects to the page being previewed.
 */
export async function GET(request: Request) {
  // Runs per request: the answer depends on the secret in the URL.
  await connection();
  const token = process.env.SANITY_API_READ_TOKEN;
  if (process.env.CMS !== 'sanity' || !token) {
    return new Response('Draft mode needs CMS=sanity and SANITY_API_READ_TOKEN.', { status: 404 });
  }
  const client = createClient({ ...sanityConfig(), useCdn: false, token });
  return defineEnableDraftMode({ client }).GET(request);
}
