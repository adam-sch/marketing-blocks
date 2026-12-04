import { ctaAccent, ctaBand, ctaPlain } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Cta } from './Cta.js';

const meta = {
  title: 'Blocks/CTA',
  component: Cta,
  args: { block: ctaAccent },
} satisfies Meta<typeof Cta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Accent: Story = {};

export const Band: Story = {
  args: { block: ctaBand },
};

export const Plain: Story = {
  args: { block: ctaPlain },
};
