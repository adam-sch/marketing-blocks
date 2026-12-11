import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import { type ReactNode, Suspense } from 'react';
import { DraftModeBanner } from '@/components/draft-mode-banner';
import { LazySanityDraftTools } from '@/components/lazy-sanity-draft-tools';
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
  return process.env.CMS === 'sanity' ? <LazySanityDraftTools /> : <DraftModeBanner />;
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
