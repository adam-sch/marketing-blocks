import { createStudioConfig } from './src/config.js';

// The standalone Studio, for `pnpm dev` in this folder and `sanity deploy`.
export default createStudioConfig({
  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? '',
  dataset: process.env.SANITY_STUDIO_DATASET ?? 'production',
});
