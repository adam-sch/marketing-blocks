import { statsBlock } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Stats } from './Stats.js';

const meta = {
  title: 'Blocks/Stats',
  component: Stats,
  args: { block: statsBlock },
} satisfies Meta<typeof Stats>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    const terms = canvas.getAllByRole('term');
    await expect(terms.map((term) => term.textContent)).toEqual(
      statsBlock.items.map((item) => item.label),
    );
  },
};

export const Three: Story = {
  args: { block: { ...statsBlock, key: 'stats-three', items: statsBlock.items.slice(0, 3) } },
};
