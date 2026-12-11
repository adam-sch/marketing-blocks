import type { SiteSettings } from '@marketing-blocks/content';
import { blockComponents } from '@/lib/block-components';

const SiteLink = blockComponents.Link;

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const { siteName, footer } = settings;
  return (
    <footer className="border-rule border-t bg-band">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <p className="font-display font-semibold text-heading text-xl lg:col-span-2">
            {siteName}
          </p>
          {footer.columns.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h2 className="font-heading font-semibold text-heading text-sm uppercase tracking-wide">
                {column.heading}
              </h2>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <SiteLink
                      href={link.href}
                      className="rounded text-ink underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {link.label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 border-rule border-t pt-6 text-muted text-sm">{footer.legal}</p>
      </div>
    </footer>
  );
}
