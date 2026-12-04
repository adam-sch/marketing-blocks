import { quoteBlock, quoteNoAvatar } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Quote } from './Quote.js';

const meta = {
  title: 'Blocks/Quote',
  component: Quote,
  args: { block: quoteBlock },
} satisfies Meta<typeof Quote>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithAvatar: Story = {};

export const WithoutAvatar: Story = {
  args: { block: quoteNoAvatar },
};
