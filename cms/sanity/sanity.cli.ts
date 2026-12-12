import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? '',
    dataset: process.env.SANITY_STUDIO_DATASET ?? 'production',
  },
  typegen: {
    // Queries live in the adapter. TypeGen reads them with this schema and
    // writes a result type for each one next to them.
    path: '../../packages/adapter-sanity/src/**/*.ts',
    schema: 'schema.json',
    generates: '../../packages/adapter-sanity/src/sanity.types.ts',
    overloadClientMethods: false,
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
