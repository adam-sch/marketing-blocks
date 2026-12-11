import { faqBlock } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Faq } from './Faq.js';

const meta = {
  title: 'Blocks/FAQ',
  component: Faq,
  args: { block: faqBlock },
} satisfies Meta<typeof Faq>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    await step('questions are native disclosures in the tab order', async () => {
      const first = canvas.getByText(faqBlock.items[0]?.question ?? '');
      const details = first.closest('details');
      await expect(details).not.toHaveAttribute('open');
      await expect(canvas.getByText(/Upgrades apply right away/)).not.toBeVisible();
      await userEvent.tab();
      await expect(first).toHaveFocus();
      await userEvent.click(first);
      await expect(details).toHaveAttribute('open');
      await expect(canvas.getByText(/Upgrades apply right away/)).toBeVisible();
    });

    await step('outputs FAQPage structured data for every question', async () => {
      const script = canvasElement.querySelector('script[type="application/ld+json"]');
      const data = JSON.parse(script?.textContent ?? '{}');
      await expect(data['@type']).toBe('FAQPage');
      await expect(data.mainEntity).toHaveLength(faqBlock.items.length);
    });
  },
};

export const WithoutStructuredData: Story = {
  args: { structuredData: false },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('script[type="application/ld+json"]')).toBeNull();
  },
};
