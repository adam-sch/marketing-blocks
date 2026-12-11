import { decodeSignatureHeader, isValidSignature, SIGNATURE_HEADER_NAME } from '@sanity/webhook';

/** Signed webhooks older than this are rejected, so a captured request can't be replayed later. */
export const MAX_WEBHOOK_AGE_MS = 5 * 60_000;

export interface RevalidateOptions {
  /** The webhook's secret, from `SANITY_REVALIDATE_SECRET`. */
  secret: string | undefined;
  /** Expires a cache tag. In the route this is Next.js `revalidateTag`. */
  revalidate: (tag: string) => void;
  /** The cache tag every Sanity read carries. */
  tag: string;
  now?: () => number;
}

async function verify(body: string, header: string | null, secret: string, now: number) {
  if (!header) return false;
  try {
    const { timestamp } = decodeSignatureHeader(header);
    if (Math.abs(now - timestamp) > MAX_WEBHOOK_AGE_MS) return false;
    return await isValidSignature(body, header, secret);
  } catch {
    // A malformed header is the same as a wrong one.
    return false;
  }
}

/**
 * Handles a Sanity webhook: checks its signature, then expires every page
 * built from Sanity content. Any published change can affect other pages
 * (a page's slug appears in links and menus, a resource in every list), so
 * the whole Sanity tag is expired rather than one document's pages.
 */
export async function handleRevalidate(
  request: Request,
  options: RevalidateOptions,
): Promise<Response> {
  const { secret, revalidate, tag, now = Date.now } = options;
  if (!secret) {
    console.error('SANITY_REVALIDATE_SECRET is not set, so webhooks are refused.');
    return Response.json({ message: 'Revalidation is not configured' }, { status: 500 });
  }

  const body = await request.text();
  if (!(await verify(body, request.headers.get(SIGNATURE_HEADER_NAME), secret, now()))) {
    return Response.json({ message: 'Invalid signature' }, { status: 401 });
  }

  let type: unknown;
  try {
    type = (JSON.parse(body) as { _type?: unknown })._type;
  } catch {
    return Response.json({ message: 'Body is not JSON' }, { status: 400 });
  }

  revalidate(tag);
  return Response.json({ revalidated: [tag], type: typeof type === 'string' ? type : null });
}
