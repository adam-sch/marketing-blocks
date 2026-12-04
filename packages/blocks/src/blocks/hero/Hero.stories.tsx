import { heroCentered, heroLottie, heroSplit } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Hero } from './Hero.js';

const meta = {
  title: 'Blocks/Hero',
  component: Hero,
  args: { block: heroSplit },
} satisfies Meta<typeof Hero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Split: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent(heroSplit.heading);

    // The hero image is the LCP element: eager, high priority, and preloaded.
    const image = canvas.getByRole('img', { name: /dashboard/i });
    await expect(image).toHaveAttribute('loading', 'eager');
    await expect(image).toHaveAttribute('fetchpriority', 'high');
    const src = image.getAttribute('src') ?? '';
    await expect(document.head.querySelector(`link[rel="preload"][href="${src}"]`)).not.toBeNull();
  },
};

export const Centered: Story = {
  args: { block: heroCentered },
};

export const WithLottie: Story = {
  args: { block: heroLottie },
  play: async ({ canvas, userEvent }) => {
    const pause = await canvas.findByRole('button', { name: 'Pause animation' }, { timeout: 5000 });
    await userEvent.click(pause);
    await expect(canvas.getByRole('button', { name: 'Play animation' })).toBeVisible();
    await waitFor(() =>
      expect(canvas.getByTestId('lottie-container').querySelector('svg')).not.toBeNull(),
    );
  },
};

export const HeadingOnly: Story = {
  args: {
    block: { key: 'hero-minimal', type: 'hero', variant: 'centered', heading: 'Plain and simple' },
  },
};

export const NotAboveTheFold: Story = {
  name: 'Lower on the page (no preload)',
  args: { block: heroSplit, priority: false },
  play: async ({ canvas }) => {
    const image = canvas.getByRole('img', { name: /dashboard/i });
    await expect(image).toHaveAttribute('loading', 'lazy');
  },
};
