/**
 * Seeds a Sanity dataset with the Acme Cloud sample content.
 *
 *   pnpm --filter @marketing-blocks/sanity-studio seed            # upload
 *   pnpm --filter @marketing-blocks/sanity-studio seed --dry-run  # list what would be written
 *
 * Runs through `sanity exec`, which supplies an authenticated client: either
 * the token from `sanity login` or SANITY_AUTH_TOKEN with write access.
 * Documents have fixed ids and are written with createOrReplace, so running
 * the seed again resets the sample content without duplicating it.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { acmeContent, FIXTURE_ASSET_BASE } from '@marketing-blocks/content/fixtures';
import { getCliClient } from 'sanity/cli';
import { apiVersion } from '../src/config.js';
import { collectAssets, toSanityDocuments } from '../src/seed/to-documents.js';

const dryRun = process.argv.includes('--dry-run');
const assetDir = path.resolve(process.cwd(), '../../packages/content/assets');

function localPath(src: string): string {
  if (!src.startsWith(`${FIXTURE_ASSET_BASE}/`)) {
    throw new Error(`Expected a sample asset under ${FIXTURE_ASSET_BASE}/, got ${src}`);
  }
  return path.join(assetDir, src.slice(FIXTURE_ASSET_BASE.length + 1));
}

async function main() {
  const { images, files } = collectAssets(acmeContent);
  const sources = [
    ...[...images.keys()].map((src) => ['image', src] as const),
    ...[...files].map((src) => ['file', src] as const),
  ];

  if (dryRun) {
    const documents = toSanityDocuments(acmeContent, {
      assets: { image: (image) => `dry-run:${image.src}`, file: (src) => `dry-run:${src}` },
    });
    const counts = new Map<string, number>();
    for (const doc of documents) counts.set(doc._type, (counts.get(doc._type) ?? 0) + 1);
    console.warn(`Would upload ${sources.length} assets and write ${documents.length} documents:`);
    for (const [type, count] of counts) console.warn(`  ${type}: ${count}`);
    return;
  }

  const client = getCliClient({ apiVersion });
  const { projectId, dataset } = client.config();
  console.warn(`Seeding ${projectId}/${dataset}`);

  const assetIds = new Map<string, string>();
  for (const [kind, src] of sources) {
    const file = localPath(src);
    const asset = await client.assets.upload(kind, await readFile(file), {
      filename: path.basename(file),
    });
    assetIds.set(src, asset._id);
    console.warn(`  uploaded ${src}`);
  }

  const lookup = (src: string) => {
    const id = assetIds.get(src);
    if (!id) throw new Error(`No uploaded asset for ${src}`);
    return id;
  };
  const documents = toSanityDocuments(acmeContent, {
    assets: { image: (image) => lookup(image.src), file: lookup },
  });

  const transaction = client.transaction();
  for (const document of documents) transaction.createOrReplace(document);
  await transaction.commit({ visibility: 'sync' });
  console.warn(`Wrote ${documents.length} documents.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
