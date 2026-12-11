import { defineConfig } from 'vitest/config';

const sourceCondition = '@marketing-blocks/source';

export default defineConfig({
  resolve: { conditions: [sourceCondition] },
  ssr: { resolve: { conditions: [sourceCondition] } },
  test: {
    name: 'adapter-wordpress',
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
