import type { MetadataRoute } from 'next';
import { getAllPageSlugs, getPage, getSiteSettings } from '@/lib/content';
import { pathForSlug } from '@/lib/page-segments';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ siteUrl }, slugs] = await Promise.all([getSiteSettings(), getAllPageSlugs()]);
  const pages = await Promise.all(slugs.map((slug) => getPage(slug)));
  return pages
    .filter((page) => page && !page.seo.noIndex && !page.seo.canonicalUrl)
    .map((page) => ({ url: new URL(pathForSlug(page?.slug ?? ''), siteUrl).toString() }));
}
