import { richTextBlock } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { RichText } from './RichText.js';

const meta = {
  title: 'Blocks/RichText',
  component: RichText,
  args: { block: richTextBlock },
} satisfies Meta<typeof RichText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EveryNodeType: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 2 })).toHaveTextContent('Why we built');
    await expect(canvas.getByRole('heading', { level: 3 })).toHaveTextContent('day one');
    await expect(canvas.getAllByRole('list')).toHaveLength(2);
    await expect(canvas.getByRole('link', { name: 'self-serve workflows' })).toHaveAttribute(
      'href',
      '/platform/deploys',
    );
  },
};
