import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defaultClientConditions, defaultServerConditions, defineConfig } from 'vite';

/** Resolve workspace packages to their TypeScript source, so nothing needs a build first. */
const sourceCondition = '@marketing-blocks/source';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    conditions: [sourceCondition, ...defaultClientConditions],
  },
  ssr: {
    resolve: {
      conditions: [sourceCondition, ...defaultServerConditions],
    },
  },
});
