import { formEmbedHubspot, formEmbedMarketo } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FormEmbed } from './FormEmbed.js';

const meta = {
  title: 'Blocks/FormEmbed',
  component: FormEmbed,
  args: { block: formEmbedHubspot },
} satisfies Meta<typeof FormEmbed>;

export default meta;
type Story = StoryObj<typeof meta>;

export const HubSpot: Story = {};

export const Marketo: Story = {
  args: { block: formEmbedMarketo },
};
