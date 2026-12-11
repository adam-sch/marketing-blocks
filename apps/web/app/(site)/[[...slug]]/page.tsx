import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { PageBlocks } from '@/components/page-blocks';
import {
  getAllPageSlugs,
  getDraftPage,
  getPage,
  getRedirects,
  getSiteSettings,
} from '@/lib/content';
import { pageMetadata } from '@/lib/metadata';
import { pathForSlug, slugFromParams } from '@/lib/page-segments';
import { findRedirect } from '@/lib/redirects';

interface Props {
  params: Promise<{ slug?: string[] }>;
}

/*
 * Published pages prerender in full from generateStaticParams. There is no
 * useful static shell for an unknown slug, so render those before
 * responding instead. Without this, regenerating the route after a
 * revalidation tries to build a shell with unknown params and fails.
 */
export const instant = false;

export async function generateStaticParams() {
  const slugs = await getAllPageSlugs();
  return slugs.map((slug) => ({ slug: slug === '' ? [] : slug.split('/') }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage(slugFromParams((await params).slug));
  if (!page) return {};
  return pageMetadata(page, await getSiteSettings());
}

/*
 * Every page prerenders in full. Resource lists show their first, unfiltered
 * page here; proxy.ts sends filtered requests to app/resource-query.
 */
export default async function CmsPage({ params }: Props) {
  const slug = slugFromParams((await params).slug);
  const page = (await draftMode()).isEnabled ? await getDraftPage(slug) : await getPage(slug);

  if (!page) {
    // proxy.ts answers CMS redirects first. This catches one published since
    // the proxy last loaded them.
    const match = findRedirect(await getRedirects(), pathForSlug(slug));
    if (match?.permanent) permanentRedirect(match.destination);
    if (match) redirect(match.destination);
    notFound();
  }

  return <PageBlocks page={page} />;
}
