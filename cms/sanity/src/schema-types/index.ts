import { blockSchemaTypes } from './blocks/index.js';
import { navigation } from './documents/navigation.js';
import { page } from './documents/page.js';
import { redirect } from './documents/redirect.js';
import { resource } from './documents/resource.js';
import { siteSettings } from './documents/site-settings.js';
import { resourceType, topic } from './documents/taxonomy.js';
import { accessibleImage } from './objects/accessible-image.js';
import { link } from './objects/link.js';
import { media } from './objects/media.js';
import { richText } from './objects/rich-text.js';
import { seo } from './objects/seo.js';

export { type BlockSchemaName, blockSchemaName } from './blocks/index.js';

/** Singleton document types and their fixed ids. */
export const singletons = {
  siteSettings: 'siteSettings',
  navigation: 'navigation',
} as const;

export const schemaTypes = [
  page,
  resource,
  resourceType,
  topic,
  redirect,
  siteSettings,
  navigation,
  link,
  accessibleImage,
  media,
  seo,
  richText,
  ...blockSchemaTypes,
];
