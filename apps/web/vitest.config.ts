import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname) },
    conditions: ['@marketing-blocks/source'],
  },
  ssr: { resolve: { conditions: ['@marketing-blocks/source'] } },
  test: { name: 'web', include: ['lib/**/*.test.ts'], environment: 'node' },
});
