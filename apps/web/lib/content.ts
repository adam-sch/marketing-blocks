import type {
  ContentAdapter,
  Page,
  Redirect,
  ResourceQuery,
  ResourceResults,
  SiteSettings,
} from '@marketing-blocks/content';
import { cacheLife } from 'next/cache';
import { createAdapter } from './adapter';

let adapter: ContentAdapter | undefined;

function getAdapter(): ContentAdapter {
  adapter ??= createAdapter();
  return adapter;
}

/*
 * Every read is a 'use cache' entry that lives until the CMS says otherwise:
 * the Sanity adapter tags each entry, and /api/revalidate expires the tag
 * when content is published. Sample content never changes.
 */

export async function getPage(slug: string): Promise<Page | null> {
  'use cache';
  cacheLife('max');
  return getAdapter().getPage(slug, { preview: false });
}

/**
 * A page with its drafts applied, for draft mode. Never cached: an editor
 * should see each change on the next load.
 */
export async function getDraftPage(slug: string): Promise<Page | null> {
  return getAdapter().getPage(slug, { preview: true });
}

export async function getAllPageSlugs(): Promise<string[]> {
  'use cache';
  cacheLife('max');
  return getAdapter().getAllPageSlugs();
}

export async function getResources(query: ResourceQuery): Promise<ResourceResults> {
  'use cache';
  cacheLife('max');
  return getAdapter().getResources(query);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  'use cache';
  cacheLife('max');
  return getAdapter().getSiteSettings();
}

export async function getRedirects(): Promise<Redirect[]> {
  'use cache';
  cacheLife('max');
  return getAdapter().getRedirects();
}
