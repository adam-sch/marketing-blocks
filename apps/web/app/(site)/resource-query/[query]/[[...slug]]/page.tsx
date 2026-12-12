import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageBlocks } from '@/components/page-blocks';
import { getPage, getSiteSettings } from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { slugFromParams } from '@/lib/page-segments';
import { decodeResourceQuery } from '@/lib/resource-query-route';

/*
 * The filtered view of a page with a resource list, reached only through the
 * rewrite in proxy.ts: `/resources?topic=security` renders here as
 * `/resource-query/<encoded params>/resources`. The URL in the browser keeps
 * its query string.
 */

// Render the whole response before sending it, so the results are in the
// HTML without JavaScript. The data reads are cached, so this stays fast.
export const instant = false;

interface Props {
  params: Promise<{ query: string; slug?: string[] }>;
}

async function load(params: Props['params']) {
  const { query, slug } = await params;
  const page = await getPage(slugFromParams(slug));
  // A page without a resource list ignores the params and renders as usual.
  return page && { page, searchParams: decodeResourceQuery(query) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const loaded = await load(params);
  if (!loaded) return {};
  // The canonical URL stays the unfiltered page, so filtered views are not indexed separately.
  return pageMetadata(loaded.page, await getSiteSettings());
}

export default async function FilteredPage({ params }: Props) {
  const loaded = await load(params);
  if (!loaded) notFound();
  return <PageBlocks page={loaded.page} searchParams={loaded.searchParams} />;
}
