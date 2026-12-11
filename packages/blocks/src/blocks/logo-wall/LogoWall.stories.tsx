import { logoWallGrid, logoWallMarquee } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { LogoWall } from './LogoWall.js';

const meta = {
  title: 'Blocks/LogoWall',
  component: LogoWall,
  args: { block: logoWallGrid },
} satisfies Meta<typeof LogoWall>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Grid: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('img')).toHaveLength(logoWallGrid.logos.length);
  },
};

export const Marquee: Story = {
  args: { block: logoWallMarquee },
  play: async ({ canvas, userEvent, step }) => {
    const track = canvas.getByTestId('marquee-track');

    await step('screen readers get one copy of the logos', async () => {
      await expect(canvas.getAllByRole('img')).toHaveLength(logoWallMarquee.logos.length);
    });

    await step('the pause button stops the animation', async () => {
      await expect(getComputedStyle(track).animationPlayState).toBe('running');
      await userEvent.click(canvas.getByRole('button', { name: 'Pause animation' }));
      await expect(getComputedStyle(track).animationPlayState).toBe('paused');
    });

    await step('and starts it again', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Play animation' }));
      await expect(getComputedStyle(track).animationPlayState).toBe('running');
    });
  },
};

export const WithoutHeading: Story = {
  args: { block: { ...logoWallGrid, key: 'logos-no-heading', heading: undefined } },
};
