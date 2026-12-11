import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { conditions: ['@marketing-blocks/source'] },
  ssr: { resolve: { conditions: ['@marketing-blocks/source'] } },
  test: { environment: 'node', include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'] },
});
