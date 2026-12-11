import type { Redirect } from '@marketing-blocks/content';

/** Finds the CMS redirect for a path, ignoring a trailing slash. */
export function findRedirect(redirects: Redirect[], path: string): Redirect | undefined {
  const normalized = path.length > 1 ? path.replace(/\/+$/, '') : path;
  return redirects.find((redirect) => redirect.source === normalized);
}

/**
 * Keeps the last result of `load` for `ttlMs`. Concurrent callers share one
 * request, and a failed refresh keeps serving the previous result.
 */
export function memoizeWithTtl<T>(load: () => Promise<T>, ttlMs: number, now = Date.now) {
  let value: T | undefined;
  let loadedAt = Number.NEGATIVE_INFINITY;
  let pending: Promise<T> | undefined;

  return async (): Promise<T> => {
    if (value !== undefined && now() - loadedAt < ttlMs) return value;
    pending ??= load()
      .then((result) => {
        value = result;
        loadedAt = now();
        return result;
      })
      .catch((error: unknown) => {
        if (value !== undefined) return value;
        throw error;
      })
      .finally(() => {
        pending = undefined;
      });
    return pending;
  };
}
