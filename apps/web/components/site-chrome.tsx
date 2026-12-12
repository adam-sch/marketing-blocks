import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { getSiteSettings } from '@/lib/content';

/** Skip link, header, main landmark, and footer around a page. */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <div className="bg-white font-body text-ink antialiased">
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
    </div>
  );
}
