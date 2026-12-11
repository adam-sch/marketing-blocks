import { map } from 'rxjs';
import {
  type DocumentLocationResolver,
  defineDocuments,
  presentationTool,
} from 'sanity/presentation';

/** Draft-mode routes in apps/web. Presentation enables draft mode before loading a preview. */
export const draftModeRoutes = {
  enable: '/api/draft-mode/enable',
  disable: '/api/draft-mode/disable',
} as const;

const pageLocationQuery = `{
  "page": *[_id == $id][0]{title, "slug": slug.current},
  "homeId": *[_type == "siteSettings"][0].homePage._ref
}`;

interface PageLocation {
  page: { title?: string; slug?: string } | null;
  homeId?: string;
}

/**
 * Where each document shows up on the site. A page is at its slug, except the
 * home page, which is only at `/`. Settings and navigation are on every page.
 */
export const locate: DocumentLocationResolver = (params, { documentStore }) => {
  if (params.type === 'siteSettings' || params.type === 'navigation') {
    return {
      message: 'Used on every page',
      tone: 'positive',
      locations: [{ title: 'Home', href: '/' }],
    };
  }
  if (params.type !== 'page') return null;

  const publishedId = params.id.replace(/^drafts\./, '');
  return documentStore
    .listenQuery(pageLocationQuery, { id: params.id }, { perspective: params.perspectiveStack })
    .pipe(
      map(({ page, homeId }: PageLocation) => {
        if (!page) return null;
        const title = page.title ?? 'Untitled page';
        if (homeId === publishedId) return { locations: [{ title, href: '/' }] };
        if (!page.slug) return { message: 'Add a slug to preview this page', tone: 'caution' };
        return { locations: [{ title, href: `/${page.slug}` }] };
      }),
    );
};

/** Which document a URL in the preview is about, so Presentation opens it beside the preview. */
export const mainDocuments = defineDocuments([
  { route: '/', filter: `_id == *[_type == "siteSettings"][0].homePage._ref` },
  { route: '/:slug', filter: `_type == "page" && slug.current == $slug` },
  {
    route: '/:section/:slug',
    filter: `_type == "page" && slug.current == $section + "/" + $slug`,
  },
]);

/**
 * The Presentation tool, previewing the site at `origin`: the same origin when
 * the Studio is embedded in apps/web, or the site's URL for a standalone Studio.
 */
export function presentation(origin?: string) {
  return presentationTool({
    previewUrl: { origin, previewMode: draftModeRoutes },
    resolve: { locations: locate, mainDocuments },
  });
}
