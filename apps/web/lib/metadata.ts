import type { Page, SiteSettings } from '@marketing-blocks/content';
import type { Metadata } from 'next';
import { pathForSlug } from './page-segments';

/** Next.js metadata for a page from its SEO fields, falling back to the site defaults. */
export function pageMetadata(page: Page, settings: SiteSettings): Metadata {
  const { seo } = page;
  const description = seo.description ?? settings.defaultSeo.description;
  const ogImage = seo.ogImage ?? settings.defaultSeo.ogImage;
  return {
    // The home page title is used as is; other pages get the "| Site" suffix from the layout.
    title: seo.title
      ? { absolute: seo.title }
      : page.slug === ''
        ? { absolute: settings.siteName }
        : page.title,
    description,
    alternates: { canonical: seo.canonicalUrl ?? pathForSlug(page.slug) },
    robots: seo.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: seo.title ?? page.title,
      description,
      url: pathForSlug(page.slug),
      images: ogImage
        ? [{ url: ogImage.src, width: ogImage.width, height: ogImage.height, alt: ogImage.alt }]
        : undefined,
    },
  };
}
