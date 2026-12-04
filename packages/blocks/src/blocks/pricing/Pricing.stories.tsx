import type { PricingBlock } from '@marketing-blocks/content';
import { pricingBlock } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { Pricing } from './Pricing.js';

const meta = {
  title: 'Blocks/Pricing',
  component: Pricing,
  args: { block: pricingBlock },
} satisfies Meta<typeof Pricing>;

export default meta;
type Story = StoryObj<typeof meta>;

function tierCard(canvasElement: HTMLElement, name: string) {
  const heading = within(canvasElement).getByRole('heading', { level: 3, name });
  const card = heading.closest('li');
  if (!card) throw new Error(`No card for tier ${name}`);
  return within(card);
}

export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const team = tierCard(canvasElement, 'Team');
    const monthly = canvas.getByRole('radio', { name: 'Monthly' });
    const annual = canvas.getByRole('radio', { name: /^Annual/ });

    await step('shows annual prices by default', async () => {
      await expect(annual).toBeChecked();
      await expect(team.getByText('$20')).toBeVisible();
      await expect(team.getByText('$25')).not.toBeVisible();
      await expect(team.getByText('Billed annually')).toBeVisible();
    });

    await step('switching to monthly updates every tier', async () => {
      await userEvent.click(monthly);
      await expect(monthly).toBeChecked();
      await expect(team.getByText('$25')).toBeVisible();
      await expect(team.getByText('$20')).not.toBeVisible();
      await expect(team.getByText('Billed monthly')).toBeVisible();
      await expect(tierCard(canvasElement, 'Starter').getByText('Billed monthly')).toBeVisible();
    });

    await step('arrow keys switch periods, like any radio group', async () => {
      await expect(monthly).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      await expect(annual).toBeChecked();
      await expect(team.getByText('$20')).toBeVisible();
    });

    await step('custom prices do not change with the period', async () => {
      await expect(tierCard(canvasElement, 'Enterprise').getByText('Custom')).toBeVisible();
    });
  },
};

export const MonthlyByDefault: Story = {
  args: { block: { ...pricingBlock, key: 'pricing-monthly', defaultPeriod: 'monthly' } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radio', { name: 'Monthly' })).toBeChecked();
  },
};

const customOnly: PricingBlock = {
  ...pricingBlock,
  key: 'pricing-custom',
  heading: 'Enterprise plans',
  intro: 'Sample plans for a fictional product.',
  tiers: pricingBlock.tiers.filter((tier) => tier.price.kind === 'custom'),
};

export const CustomPricingOnly: Story = {
  name: 'Custom pricing only (no toggle)',
  args: { block: customOnly },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('radiogroup')).toBeNull();
    await expect(canvas.queryByRole('radio')).toBeNull();
  },
};
