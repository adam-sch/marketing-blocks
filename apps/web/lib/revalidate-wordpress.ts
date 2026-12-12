import { MAX_WEBHOOK_AGE_MS } from './revalidate';

export const TIMESTAMP_HEADER = 'x-acme-timestamp';
export const SIGNATURE_HEADER = 'x-acme-signature';

export interface WordPressRevalidateOptions {
  /** The shared secret, from `WORDPRESS_REVALIDATE_SECRET`. */
  secret: string | undefined;
  /** Expires a cache tag. In the route this is Next.js `revalidateTag`. */
  revalidate: (tag: string) => void;
  /** The cache tag every WordPress read carries. */
  tag: string;
  now?: () => number;
}

const encoder = new TextEncoder();

/** Hex HMAC-SHA256, the format PHP's `hash_hmac('sha256', …)` returns. */
export async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return Buffer.from(signature).toString('hex');
}

/** Compares two strings in time that doesn't depend on where they differ. */
export function safeEqual(a: string, b: string): boolean {
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  let difference = left.length ^ right.length;
  for (let index = 0; index < left.length; index++) {
    difference |= (left[index] ?? 0) ^ (right[index % right.length] ?? 0);
  }
  return difference === 0;
}

async function verify(body: string, request: Request, secret: string, now: number) {
  const timestamp = request.headers.get(TIMESTAMP_HEADER);
  const signature = request.headers.get(SIGNATURE_HEADER);
  if (!timestamp || !signature || !/^\d+$/.test(timestamp)) return false;
  if (Math.abs(now - Number(timestamp)) > MAX_WEBHOOK_AGE_MS) return false;
  return safeEqual(await hmacHex(secret, `${timestamp}.${body}`), signature.toLowerCase());
}

/**
 * Handles a revalidation request from the `acme-blocks` WordPress plugin:
 * checks its signature (an HMAC of the timestamp and body) and its age, then
 * expires every page built from WordPress content, for the same reasons the
 * Sanity webhook expires the whole Sanity tag.
 */
export async function handleWordPressRevalidate(
  request: Request,
  options: WordPressRevalidateOptions,
): Promise<Response> {
  const { secret, revalidate, tag, now = Date.now } = options;
  if (!secret) {
    console.error('WORDPRESS_REVALIDATE_SECRET is not set, so revalidation requests are refused.');
    return Response.json({ message: 'Revalidation is not configured' }, { status: 500 });
  }

  const body = await request.text();
  if (!(await verify(body, request, secret, now()))) {
    return Response.json({ message: 'Invalid signature' }, { status: 401 });
  }

  let type: unknown;
  try {
    type = (JSON.parse(body) as { type?: unknown }).type;
  } catch {
    return Response.json({ message: 'Body is not JSON' }, { status: 400 });
  }

  revalidate(tag);
  return Response.json({ revalidated: [tag], type: typeof type === 'string' ? type : null });
}
