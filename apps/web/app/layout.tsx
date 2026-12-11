import type { Metadata } from 'next';
import { Inter, Lato, Outfit } from 'next/font/google';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { getSiteSettings } from '@/lib/content';
import './globals.css';

const outfit = Outfit({ subsets: ['latin'], variable: '--mb-font-display' });
const inter = Inter({ subsets: ['latin'], variable: '--mb-font-heading' });
const lato = Lato({ subsets: ['latin'], weight: ['400', '700'], variable: '--mb-font-body' });

export async function generateMetadata(): Promise<Metadata> {
  const { siteName, siteUrl, defaultSeo } = await getSiteSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: defaultSeo.title ?? siteName, template: `%s | ${siteName}` },
    description: defaultSeo.description,
    openGraph: { siteName, type: 'website' },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <html lang="en" className={`${outfit.variable} ${inter.variable} ${lato.variable}`}>
      <body className="bg-white font-body text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:font-heading focus:font-semibold focus:text-accent focus:outline-2 focus:outline-heading"
        >
          Skip to content
        </a>
        <SiteHeader settings={settings} />
        <main id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
        <SiteFooter settings={settings} />
      </body>
    </html>
  );
}
