import type { Page } from '@marketing-blocks/content';
import {
  homePage,
  kitchenSinkPage,
  pricingPage,
  resourcesPage,
} from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { BlockRenderer } from '../BlockRenderer.js';
import { sampleResourceResults } from '../story-helpers.js';

interface PageStoryProps {
  page: Page;
}

/** Renders a whole sample page the way the app will: one `main`, blocks in order. */
function PagePreview({ page }: PageStoryProps) {
  const pathname = `/${page.slug}`;
  const resources = Object.fromEntries(
    page.blocks
      .filter((block) => block.type === 'resourceList')
      .map((block) => [block.key, sampleResourceResults(block, {})]),
  );
  return (
    <main>
      <BlockRenderer
        blocks={page.blocks}
        pathname={pathname}
        searchParams={{}}
        resources={resources}
      />
    </main>
  );
}

const meta = {
  title: 'Pages',
  component: PagePreview,
  parameters: {
    docs: {
      description: { component: 'Sample Acme Cloud pages rendered through `BlockRenderer`.' },
    },
  },
} satisfies Meta<typeof PagePreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = { args: { page: homePage } };

export const Pricing: Story = { args: { page: pricingPage } };

export const Resources: Story = { args: { page: resourcesPage } };

export const KitchenSink: Story = {
  name: 'Kitchen sink (every block)',
  args: { page: kitchenSinkPage },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    await expect(canvas.getByRole('search', { name: 'Filter resources' })).toBeVisible();
  },
};
