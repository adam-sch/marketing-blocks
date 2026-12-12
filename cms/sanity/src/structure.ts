import { CogIcon } from '@sanity/icons/Cog';
import { MenuIcon } from '@sanity/icons/Menu';
import type { StructureResolver } from 'sanity/structure';
import { singletons } from './schema-types/index.js';

const singletonTypes = new Set<string>(Object.values(singletons));

/**
 * Desk structure: the two singletons open straight into their one document,
 * then a list per document type.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site settings')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId(singletons.siteSettings)),
      S.listItem()
        .title('Navigation')
        .icon(MenuIcon)
        .child(S.document().schemaType('navigation').documentId(singletons.navigation)),
      S.divider(),
      S.documentTypeListItem('page').title('Pages'),
      S.documentTypeListItem('resource').title('Resources'),
      S.listItem()
        .title('Resource taxonomy')
        .child(
          S.list()
            .title('Resource taxonomy')
            .items([
              S.documentTypeListItem('resourceType').title('Types'),
              S.documentTypeListItem('topic').title('Topics'),
            ]),
        ),
      S.divider(),
      S.documentTypeListItem('redirect').title('Redirects'),
    ]);

export function isSingleton(schemaType: string): boolean {
  return singletonTypes.has(schemaType);
}
