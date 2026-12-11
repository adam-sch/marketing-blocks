import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import { VisualEditing } from 'next-sanity/visual-editing';
import { type ReactNode, Suspense } from 'react';
import { DraftModeBanner } from '@/components/draft-mode-banner';
import { SiteChrome } from '@/components/site-chrome';
import { getSiteSettings } from '@/lib/content';
import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  const { siteName, siteUrl, defaultSeo } = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: defaultSeo.title ?? siteName, template: `%s | ${siteName}` },
    description: defaultSeo.description,
    openGraph: { siteName, type: 'website' },
  };
}

/** Preview tools, rendered only in draft mode. */
async function DraftModeTools() {
  if (!(await draftMode()).isEnabled) return null;
  const sanity = process.env.CMS === 'sanity';
  return (
    <>
      <DraftModeBanner presentation={sanity} />
      {/* Click-to-edit overlays for the Sanity Presentation tool. */}
      {sanity && <VisualEditing />}
    </>
  );
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteChrome>{children}</SiteChrome>
      <Suspense fallback={null}>
        <DraftModeTools />
      </Suspense>
    </>
  );
}
