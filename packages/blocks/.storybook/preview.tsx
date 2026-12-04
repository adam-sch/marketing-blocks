import '@fontsource-variable/outfit';
import '@fontsource-variable/inter';
import '@fontsource/lato/400.css';
import '@fontsource/lato/700.css';
import './preview.css';
import type { Preview } from '@storybook/react-vite';

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
    a11y: {
      // Any axe violation fails the story's test, locally and in CI.
      test: 'error',
    },
    controls: { expanded: true },
    options: {
      storySort: { order: ['Overview', 'Blocks', 'Primitives'] },
    },
  },
  tags: ['autodocs'],
};

export default preview;
