import {
  featureGridFour,
  featureGridThree,
  featureGridTwo,
} from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { FeatureGrid } from './FeatureGrid.js';

const meta = {
  title: 'Blocks/FeatureGrid',
  component: FeatureGrid,
  args: { block: featureGridThree },
} satisfies Meta<typeof FeatureGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThreeColumns: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('heading', { level: 3 })).toHaveLength(
      featureGridThree.items.length,
    );
    await expect(canvas.getByRole('link', { name: 'How deploys work' })).toHaveAttribute(
      'href',
      '/platform/deploys',
    );
  },
};

export const TwoColumns: Story = {
  args: { block: featureGridTwo },
};

export const FourColumns: Story = {
  args: { block: featureGridFour },
};
