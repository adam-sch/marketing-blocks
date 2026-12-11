import { defineMain } from '@storybook/react-vite/node';

export default defineMain({
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.mdx', '../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  // Sample images, video, and Lottie files referenced by the fixtures.
  staticDirs: [{ from: '../../content/assets', to: '/fixtures' }],
  core: {
    disableTelemetry: true,
  },
});
