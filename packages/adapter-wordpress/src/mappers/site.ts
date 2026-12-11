import type {
  FooterColumn,
  Link,
  NavChild,
  NavItem,
  Redirect,
  SiteSettings,
} from '@marketing-blocks/content';
import type { RedirectsQueryResult, SiteSettingsQueryResult, WpMenuItem } from '../types.js';
import { compact, type Draft, mapSeo, opt, optText } from './common.js';

interface MenuNode {
  item: WpMenuItem;
  children: MenuNode[];
}

/** Rebuilds a menu's tree from `parentId`, with siblings in menu order. */
export function buildMenuTree(items: readonly WpMenuItem[] | undefined): MenuNode[] {
  const nodes = new Map<string, MenuNode>();
  for (const item of items ?? []) nodes.set(item.id, { item, children: [] });
  const roots: MenuNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.item.parentId ? nodes.get(node.item.parentId) : undefined;
    if (parent) parent.children.push(node);
    else if (!node.item.parentId) roots.push(node);
  }
  const sort = (list: MenuNode[]) => {
    list.sort((a, b) => (a.item.order ?? 0) - (b.item.order ?? 0));
    for (const node of list) sort(node.children);
  };
  sort(roots);
  return roots;
}

/**
 * Menu items that link to WordPress content carry the WordPress URL, such as
 * `https://cms.example.com/pricing/`. Those become root-relative paths on the
 * front end. Custom links pass through.
 */
export function menuHref(
  url: string | null,
  wordpressUrl: string | null | undefined,
): string | undefined {
  if (!url) return undefined;
  const base = wordpressUrl?.replace(/\/+$/, '');
  if (base && (url === base || url.startsWith(`${base}/`))) {
    const path = url.slice(base.length).replace(/(.)\/+$/, '$1');
    return path === '' ? '/' : path;
  }
  return url;
}

export function mapSiteSettings(result: SiteSettingsQueryResult): Draft<SiteSettings> {
  const wordpressUrl = result.generalSettings?.url;
  const link = (item: WpMenuItem): Draft<Link> =>
    compact({ label: opt(item.label), href: menuHref(item.url, wordpressUrl) });
  const navChild = (node: MenuNode): Draft<NavChild> =>
    compact({ ...link(node.item), description: optText(node.item.description) });
  const navItem = (node: MenuNode): Draft<NavItem> =>
    compact({
      ...link(node.item),
      children: node.children.length > 0 ? node.children.map(navChild) : undefined,
    });
  const column = (node: MenuNode): Draft<FooterColumn> => ({
    heading: opt(node.item.label),
    links: node.children.map((child) => link(child.item)),
  });

  const settings = result.acmeSiteSettings;
  const cta = buildMenuTree(result.cta?.nodes)[0];
  return {
    siteName: opt(settings?.siteName),
    siteUrl: opt(settings?.frontendUrl),
    defaultSeo: mapSeo(settings?.defaultSeo),
    navigation: compact({
      primary: buildMenuTree(result.primary?.nodes).map(navItem),
      cta: cta ? link(cta.item) : undefined,
    }),
    footer: {
      columns: buildMenuTree(result.footer?.nodes).map(column),
      legal: opt(settings?.legal),
    },
  };
}

export function mapRedirects(result: RedirectsQueryResult): Draft<Redirect>[] {
  return (result.acmeRedirects ?? []).map((redirect) =>
    compact({
      source: opt(redirect.source),
      destination: opt(redirect.destination),
      permanent: redirect.permanent ?? false,
    }),
  );
}
