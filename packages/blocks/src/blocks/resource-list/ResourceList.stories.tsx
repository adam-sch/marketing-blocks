import {
  parseResourceQuery,
  type ResourceListBlock,
  resourceQueryHref,
  type SearchParams,
} from '@marketing-blocks/content';
import { resourceListBlock } from '@marketing-blocks/content/fixtures';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { expect } from 'storybook/test';
import { sampleResourceResults } from '../../story-helpers.js';
import { ResourceList } from './ResourceList.js';

const pathname = '/resources';

/**
 * Stands in for the server round trip. In an app, submitting the filter form
 * or following a page link loads a new URL and the server renders the list
 * again. Here the story catches the form submit or link click, reads the
 * query string the browser would have requested, and re-renders with it.
 */
function SimulatedPage({
  block,
  initialSearchParams = {},
}: {
  block: ResourceListBlock;
  initialSearchParams?: SearchParams;
}) {
  const [searchParams, setSearchParams] = useState<SearchParams>(initialSearchParams);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    function onSubmit(event: SubmitEvent) {
      if (!(event.target instanceof HTMLFormElement)) return;
      event.preventDefault();
      const params = new URLSearchParams();
      for (const [name, value] of new FormData(event.target)) {
        if (typeof value === 'string') params.append(name, value);
      }
      setSearchParams(Object.fromEntries(params));
    }

    function onClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (!link) return;
      event.preventDefault();
      setSearchParams(Object.fromEntries(new URL(link.href).searchParams));
    }

    root.addEventListener('submit', onSubmit);
    root.addEventListener('click', onClick);
    return () => {
      root.removeEventListener('submit', onSubmit);
      root.removeEventListener('click', onClick);
    };
  }, []);

  const url = resourceQueryHref(pathname, parseResourceQuery(searchParams, block));

  return (
    <div ref={rootRef}>
      <p className="bg-band px-6 py-2 font-mono text-muted text-sm">
        <span className="sr-only">Simulated URL: </span>
        <span data-testid="simulated-url">{url}</span>
      </p>
      {/* A new key remounts the form, like a full page load would. */}
      <ResourceList
        key={url}
        block={block}
        searchParams={searchParams}
        results={sampleResourceResults(block, searchParams)}
        pathname={pathname}
      />
    </div>
  );
}

const meta = {
  title: 'Blocks/ResourceList',
  component: ResourceList,
  args: {
    block: resourceListBlock,
    searchParams: {},
    results: sampleResourceResults(resourceListBlock, {}),
    pathname,
  },
} satisfies Meta<typeof ResourceList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const filtered = { type: 'guide', topic: 'security' };
export const Filtered: Story = {
  args: { searchParams: filtered, results: sampleResourceResults(resourceListBlock, filtered) },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Type')).toHaveValue('guide');
    await expect(canvas.getByLabelText('Topic')).toHaveValue('security');
    await expect(canvas.getByRole('status')).toHaveTextContent('Showing 1–2 of 2 resources');
  },
};

const secondPage = { page: '2' };
export const SecondPage: Story = {
  args: { searchParams: secondPage, results: sampleResourceResults(resourceListBlock, secondPage) },
};

const noMatches = { q: 'quantum blockchain' };
export const NoResults: Story = {
  args: { searchParams: noMatches, results: sampleResourceResults(resourceListBlock, noMatches) },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No resources match these filters.')).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Clear filters' })).toHaveAttribute(
      'href',
      pathname,
    );
  },
};

const pastTheEnd = { page: '9' };
export const PageOutOfRange: Story = {
  args: { searchParams: pastTheEnd, results: sampleResourceResults(resourceListBlock, pastTheEnd) },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Go to the first page' })).toHaveAttribute(
      'href',
      pathname,
    );
  },
};

export const FilteringAndPaging: Story = {
  name: 'Filtering and paging (interaction test)',
  render: (args) => <SimulatedPage block={args.block} />,
  play: async ({ canvas, canvasElement, userEvent, step }) => {
    const url = () => canvas.getByTestId('simulated-url');
    const status = () => canvas.getByRole('status');

    await step('the filters are a plain GET form', async () => {
      const form = canvas.getByRole('search', { name: 'Filter resources' });
      await expect(form).toHaveAttribute('method', 'get');
      await expect(form).toHaveAttribute('action', pathname);
      await expect(canvas.getByLabelText('Search')).toHaveAttribute('name', 'q');
      await expect(canvas.getByLabelText('Type')).toHaveAttribute('name', 'type');
      await expect(canvas.getByLabelText('Topic')).toHaveAttribute('name', 'topic');
    });

    await step('starts on page 1 of every resource', async () => {
      await expect(status()).toHaveTextContent('Showing 1–6 of 14 resources');
      await expect(canvas.getAllByRole('article')).toHaveLength(6);
    });

    await step('filtering by type narrows the results', async () => {
      await userEvent.selectOptions(canvas.getByLabelText('Type'), 'webinar');
      await userEvent.click(canvas.getByRole('button', { name: 'Apply filters' }));
      await expect(url()).toHaveTextContent(`${pathname}?type=webinar`);
      await expect(status()).toHaveTextContent('Showing 1–3 of 3 resources');
      for (const article of canvas.getAllByRole('article')) {
        await expect(article).toHaveTextContent('Webinar');
      }
    });

    await step('search combines with the type filter', async () => {
      await userEvent.type(canvas.getByLabelText('Search'), 'incident{Enter}');
      await expect(url()).toHaveTextContent(`${pathname}?type=webinar&q=incident`);
      await expect(status()).toHaveTextContent('Showing 1–1 of 1 resource matching “incident”');
      await expect(canvas.getByRole('link', { name: /Incident response/ })).toBeVisible();
    });

    await step('clear filters goes back to everything', async () => {
      await userEvent.click(canvas.getByRole('link', { name: 'Clear filters' }));
      await expect(url()).toHaveTextContent(new RegExp(`^${pathname}$`));
      await expect(status()).toHaveTextContent('Showing 1–6 of 14 resources');
    });

    await step('pagination links carry the page in the URL', async () => {
      const next = canvas.getByRole('link', { name: 'Next page' });
      await expect(next).toHaveAttribute('href', `${pathname}?page=2`);
      await userEvent.click(next);
      await expect(status()).toHaveTextContent('Showing 7–12 of 14 resources');
      await expect(canvasElement.querySelector('[aria-current="page"]')).toHaveTextContent(
        'Page 2',
      );
      await expect(canvas.getByRole('link', { name: 'Page 1' })).toHaveAttribute('href', pathname);
    });

    await step('changing a filter starts again from page 1', async () => {
      await userEvent.selectOptions(canvas.getByLabelText('Topic'), 'cost-optimization');
      await userEvent.click(canvas.getByRole('button', { name: 'Apply filters' }));
      await expect(url()).toHaveTextContent(`${pathname}?topic=cost-optimization`);
      await expect(status()).toHaveTextContent(/^Showing 1–/);
    });
  },
};
