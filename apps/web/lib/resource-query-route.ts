import { resourceParamNames, type SearchParams } from '@marketing-blocks/content';

/**
 * Requests whose URL carries resource list params (`?topic=security&page=2`)
 * are rewritten by proxy.ts to `/resource-query/<query>/<page path>`. The
 * query is then a route param, so the page renders the filtered results in
 * the initial HTML instead of streaming them into a hidden boundary that
 * needs JavaScript to reveal.
 */
export const RESOURCE_QUERY_PREFIX = '/resource-query';

const names: readonly string[] = Object.values(resourceParamNames);

/** Keeps only the resource list params, in a stable order. Returns `''` when there are none. */
export function encodeResourceQuery(params: URLSearchParams): string {
  const kept = new URLSearchParams();
  for (const name of names) {
    const value = params.get(name);
    if (value !== null && value !== '') kept.set(name, value);
  }
  return kept.toString();
}

/** The rewrite target for a request, or `undefined` when it needs no rewrite. */
export function resourceQueryRewrite(
  pathname: string,
  params: URLSearchParams,
): string | undefined {
  if (pathname === RESOURCE_QUERY_PREFIX || pathname.startsWith(`${RESOURCE_QUERY_PREFIX}/`)) {
    return undefined;
  }
  const query = encodeResourceQuery(params);
  if (!query) return undefined;
  const path = pathname === '/' ? '' : pathname;
  return `${RESOURCE_QUERY_PREFIX}/${toBase64Url(query)}${path}`;
}

// Base64url keeps the segment free of `%`, `&`, and `=`, which Next.js may or
// may not have decoded by the time a route param reaches the page.
function toBase64Url(text: string): string {
  return Buffer.from(text, 'utf8').toString('base64url');
}

function fromBase64Url(segment: string): string {
  return Buffer.from(segment, 'base64url').toString('utf8');
}

/** Reads the route param back into search params. */
export function decodeResourceQuery(segment: string): SearchParams {
  const params = new URLSearchParams(fromBase64Url(segment));
  const result: SearchParams = {};
  for (const name of names) {
    const value = params.get(name);
    if (value !== null) result[name] = value;
  }
  return result;
}
