import type { Metadata } from 'next';
import { NotFoundContent } from '@/components/not-found-content';
import { SiteChrome } from '@/components/site-chrome';
import { getSiteSettings } from '@/lib/content';
import './(site)/globals.css';

// Next.js adds `noindex` to 404 responses itself.
export async function generateMetadata(): Promise<Metadata> {
  const { siteName } = await getSiteSettings();
  return { title: `Page not found | ${siteName}` };
}

/*
 * The static 404 page. proxy.ts rewrites unknown paths here, so they get a
 * real 404 status for browsers and crawlers alike.
 */
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundContent />
    </SiteChrome>
  );
}
