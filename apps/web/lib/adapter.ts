import { type ContentAdapter, createMemoryAdapter } from '@marketing-blocks/content';
import { acmeContent } from '@marketing-blocks/content/fixtures';
import { resolveCms } from './cms';
import { createSanityContentAdapter } from './sanity';
import { createWordPressContentAdapter } from './wordpress';

export interface AdapterOptions {
  /**
   * Tag CMS reads for Next.js caching. Only valid inside a `'use cache'`
   * scope, so code outside rendering (the proxy) turns it off.
   */
  cacheTags?: boolean;
}

/** The content adapter for the CMS chosen with `CMS`. */
export function createAdapter({ cacheTags = true }: AdapterOptions = {}): ContentAdapter {
  switch (resolveCms(process.env.CMS)) {
    case 'sanity':
      return createSanityContentAdapter({ cacheTags });
    case 'wordpress':
      return createWordPressContentAdapter({ cacheTags });
    case 'memory':
      return createMemoryAdapter(acmeContent);
  }
}
