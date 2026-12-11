import { type ContentAdapter, createMemoryAdapter } from '@marketing-blocks/content';
import { acmeContent } from '@marketing-blocks/content/fixtures';
import { resolveCms } from './cms';
import { createSanityContentAdapter } from './sanity';

export interface AdapterOptions {
  /**
   * Tag Sanity reads for Next.js caching. Only valid inside a `'use cache'`
   * scope, so code outside rendering (the proxy) turns it off.
   */
  cacheTags?: boolean;
}

/** The content adapter for the CMS chosen with `CMS`. */
export function createAdapter({ cacheTags = true }: AdapterOptions = {}): ContentAdapter {
  return resolveCms(process.env.CMS) === 'sanity'
    ? createSanityContentAdapter({ cacheTags })
    : createMemoryAdapter(acmeContent);
}
