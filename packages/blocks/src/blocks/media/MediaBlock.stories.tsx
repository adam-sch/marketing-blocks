import { mediaImage, mediaLottie, mediaVideo } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { MediaBlock } from './MediaBlock.js';

const meta = {
  title: 'Blocks/Media',
  component: MediaBlock,
  args: { block: mediaImage },
} satisfies Meta<typeof MediaBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Image: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img')).toHaveAttribute('loading', 'lazy');
  },
};

export const Video: Story = {
  args: { block: mediaVideo },
  play: async ({ canvasElement }) => {
    const video = canvasElement.querySelector('video');
    await expect(video).toHaveAttribute('controls');
    await expect(video).not.toHaveAttribute('autoplay');
    await expect(video?.querySelector('track[kind="captions"]')).not.toBeNull();
  },
};

export const Lottie: Story = {
  args: { block: mediaLottie },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('button', { name: 'Pause animation' }, { timeout: 5000 }),
    ).toBeVisible();
    await expect(canvas.getByRole('img', { name: /Animated rings/ })).toBeVisible();
  },
};
