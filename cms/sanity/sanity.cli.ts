import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? '',
    dataset: process.env.SANITY_STUDIO_DATASET ?? 'production',
  },
  vite: (config) => ({
    ...config,
    resolve: {
      ...config.resolve,
      // Read workspace packages from source, like the rest of the repo.
      conditions: ['@marketing-blocks/source', 'browser', 'module', 'import', 'default'],
    },
  }),
});
