import { createDatasetFetch, createSanityAdapter } from '@marketing-blocks/adapter-sanity';
import { createReplayFetch, createWordPressAdapter } from '@marketing-blocks/adapter-wordpress';
import recorded from '@marketing-blocks/adapter-wordpress/fixtures/wordpress.json' with {
  type: 'json',
};
import { type ContentAdapter, createMemoryAdapter, type Image } from '@marketing-blocks/content';
import { acmeContent } from '@marketing-blocks/content/fixtures';
import { type SeedDocument, toSanityDocuments } from '@marketing-blocks/sanity-studio/seed';

/*
 * The sample content, served three ways:
 *
 * - memory: the reference implementation, straight from the content package.
 * - sanity: the Sanity seed's documents, read through the adapter's real GROQ
 *   queries, run locally with groq-js.
 * - wordpress: responses recorded from WordPress seeded with the same content
 *   (see packages/adapter-wordpress), replayed through the adapter.
 *
 * None of them needs a network or an account, so the contract runs in CI.
 */

function sanityDataset(): SeedDocument[] {
  const assets = new Map<string, SeedDocument>();
  const assetId = (kind: 'image' | 'file', src: string) =>
    `${kind}-${src.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '')}`;
  const documents = toSanityDocuments(acmeContent, {
    assets: {
      image: (image: Image) => {
        const id = assetId('image', image.src);
        assets.set(id, {
          _id: id,
          _type: 'sanity.imageAsset',
          url: image.src,
          metadata: { dimensions: { width: image.width, height: image.height } },
        });
        return id;
      },
      file: (src: string) => {
        const id = assetId('file', src);
        assets.set(id, { _id: id, _type: 'sanity.fileAsset', url: src });
        return id;
      },
    },
  });
  return [...documents, ...assets.values()];
}

export const adapters: Record<'memory' | 'sanity' | 'wordpress', ContentAdapter> = {
  memory: createMemoryAdapter(acmeContent),
  sanity: createSanityAdapter({ fetch: createDatasetFetch(sanityDataset()) }),
  wordpress: createWordPressAdapter({ fetch: createReplayFetch(recorded) }),
};

export type AdapterName = keyof typeof adapters;
export const adapterNames = Object.keys(adapters) as AdapterName[];
