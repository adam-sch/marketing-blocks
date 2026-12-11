import type { Redirect, SiteSettings } from '@marketing-blocks/content';
import type { RedirectsQueryResult, SiteSettingsQueryResult } from '../sanity.types.js';
import { compact, type Draft, type MapContext, mapArray, opt } from './common.js';
import { mapLink } from './link.js';
import { mapSeo } from './page.js';

/**
 * Maps `siteSettingsQuery`'s result, which joins the Site settings and
 * Navigation singletons into one normalized `SiteSettings`.
 */
export function mapSiteSettings(result: SiteSettingsQueryResult): Draft<SiteSettings> {
  const { settings, navigation } = result;
  const context: MapContext = { homePageId: settings?.homePageId };
  const link = (value: Parameters<typeof mapLink>[0]) => mapLink(value, context);

  return {
    siteName: opt(settings?.siteName),
    siteUrl: opt(settings?.siteUrl),
    defaultSeo: mapSeo(settings?.defaultSeo),
    navigation: compact({
      primary: mapArray(navigation?.primary, (item) => {
        const children = mapArray(item.children, (child) =>
          compact({ ...link(child), description: opt(child.description) }),
        );
        return compact({ ...link(item), children: children.length > 0 ? children : undefined });
      }),
      cta: link(navigation?.cta),
    }),
    footer: {
      columns: mapArray(navigation?.footerColumns, (column) => ({
        heading: opt(column.heading),
        links: mapArray(column.links, link),
      })),
      legal: opt(navigation?.legal),
    },
  };
}

export function mapRedirects(result: RedirectsQueryResult): Draft<Redirect>[] {
  return result.map((redirect) =>
    compact({
      source: opt(redirect.source),
      destination: opt(redirect.destination),
      permanent: redirect.permanent ?? false,
    }),
  );
}
