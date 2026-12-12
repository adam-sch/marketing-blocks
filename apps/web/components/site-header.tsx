import type { NavItem, SiteSettings } from '@marketing-blocks/content';
import { ChevronDown, Menu } from 'lucide-react';
import Link from 'next/link';
import { blockComponents } from '@/lib/block-components';

const SiteLink = blockComponents.Link;

const navLink =
  'rounded-md px-3 py-2 font-heading font-medium text-heading hover:bg-band focus-visible:outline-2 focus-visible:outline-accent';

/**
 * Submenus are native disclosures (<details>), so the menu works without
 * JavaScript and keyboard users get the browser's own toggle behavior.
 */
function NavEntry({ item }: { item: NavItem }) {
  if (!item.children?.length) {
    return (
      <li>
        <SiteLink href={item.href} className={`block ${navLink}`}>
          {item.label}
        </SiteLink>
      </li>
    );
  }
  return (
    <li className="relative">
      <details className="group/submenu">
        <summary
          className={`flex cursor-pointer list-none items-center gap-1 [&::-webkit-details-marker]:hidden ${navLink}`}
        >
          {item.label}
          <ChevronDown
            aria-hidden
            className="size-4 transition-transform group-open/submenu:rotate-180"
          />
        </summary>
        <ul className="mt-1 space-y-1 rounded-xl border border-rule bg-white p-2 lg:absolute lg:top-full lg:left-0 lg:z-20 lg:w-72 lg:shadow-lg">
          <li>
            <SiteLink
              href={item.href}
              className="block rounded-lg px-3 py-2 font-heading font-semibold text-heading hover:bg-band focus-visible:outline-2 focus-visible:outline-accent"
            >
              {item.label} overview
            </SiteLink>
          </li>
          {item.children.map((child) => (
            <li key={child.href}>
              <SiteLink
                href={child.href}
                className="block rounded-lg px-3 py-2 hover:bg-band focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span className="block font-heading font-semibold text-heading">{child.label}</span>
                {child.description ? (
                  <span className="block text-muted text-sm">{child.description}</span>
                ) : null}
              </SiteLink>
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const { siteName, navigation } = settings;
  const items = navigation.primary.map((item) => <NavEntry key={item.href} item={item} />);
  const cta = navigation.cta ? (
    <SiteLink
      href={navigation.cta.href}
      className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 py-2 font-heading font-semibold text-white hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading"
    >
      {navigation.cta.label}
    </SiteLink>
  ) : null;

  return (
    <header className="sticky top-0 z-30 border-rule border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-3 lg:px-8">
        <Link
          href="/"
          className="rounded-md font-display font-semibold text-heading text-xl focus-visible:outline-2 focus-visible:outline-accent"
        >
          {siteName}
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">{items}</ul>
        </nav>
        <div className="hidden lg:block">{cta}</div>

        <details className="lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-md px-3 font-heading font-semibold text-heading focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
            <Menu aria-hidden className="size-5" />
            Menu
          </summary>
          <nav
            aria-label="Main"
            className="absolute inset-x-0 top-full border-rule border-b bg-white px-6 py-4 shadow-lg"
          >
            <ul className="space-y-1">{items}</ul>
            {cta ? <div className="mt-4">{cta}</div> : null}
          </nav>
        </details>
      </div>
    </header>
  );
}
