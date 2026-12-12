import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { presentation } from './presentation.js';
import { schemaTypes } from './schema-types/index.js';
import { isSingleton, structure } from './structure.js';

export interface StudioOptions {
  projectId: string;
  dataset: string;
  /** Where the Studio is mounted, such as `/studio` when embedded in the Next.js app. */
  basePath?: string;
  /**
   * The site the Presentation tool previews. Leave it out when the Studio is
   * embedded in the site; set it to the site's URL for a standalone Studio.
   */
  previewOrigin?: string;
}

/** API version for every query. Pinned so a Sanity API change can't alter results unannounced. */
export const apiVersion = '2026-12-01';

/**
 * Builds the Studio config. The standalone Studio (`sanity.config.ts`) and the
 * Studio embedded in `apps/web` share it, so the schema has one source.
 */
export function createStudioConfig({
  projectId,
  dataset,
  basePath = '/',
  previewOrigin,
}: StudioOptions) {
  return defineConfig({
    name: 'default',
    title: 'Acme Cloud',
    projectId,
    dataset,
    basePath,
    schema: {
      types: schemaTypes,
      // Singletons can't be created from the "new document" menu.
      templates: (templates) => templates.filter(({ schemaType }) => !isSingleton(schemaType)),
    },
    document: {
      // Singletons can't be duplicated or deleted.
      actions: (actions, { schemaType }) =>
        isSingleton(schemaType)
          ? actions.filter(
              ({ action }) => action && !['duplicate', 'delete', 'unpublish'].includes(action),
            )
          : actions,
    },
    plugins: [
      structureTool({ structure }),
      presentation(previewOrigin),
      visionTool({ defaultApiVersion: apiVersion }),
    ],
  });
}
