import { createStudioConfig } from './src/config.js';

// The standalone Studio, for `pnpm dev` in this folder and `sanity deploy`.
export default createStudioConfig({
  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? '',
  dataset: process.env.SANITY_STUDIO_DATASET ?? 'production',
  // The Presentation tool previews the Next.js app, on its dev server by default.
  previewOrigin: process.env.SANITY_STUDIO_PREVIEW_ORIGIN ?? 'http://localhost:3000',
});
