import { resourceListBlock } from '@marketing-blocks/content/fixtures';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { sampleResourceResults } from '../../story-helpers.js';
import { ResourceList } from './ResourceList.js';

function render(searchParams: Record<string, string>) {
  return renderToStaticMarkup(
    <ResourceList
      block={resourceListBlock}
      searchParams={searchParams}
      results={sampleResourceResults(resourceListBlock, searchParams)}
      pathname="/resources"
    />,
  );
}

describe('ResourceList (server render, no JavaScript)', () => {
  it('renders a GET form that submits to the page itself', () => {
    const html = render({});
    const form = html.match(/<form [^>]*>/)?.[0];
    expect(form).toContain('method="get"');
    expect(form).toContain('action="/resources"');
    expect(form).toContain('role="search"');
    expect(html).toContain('name="q"');
    expect(html).toContain('name="type"');
    expect(html).toContain('name="topic"');
    expect(html).toContain('type="submit"');
  });

  it('reflects the URL state in the form fields', () => {
    const html = render({ type: 'guide', q: 'zero trust' });
    expect(html).toContain('value="zero trust"');
    expect(html).toMatch(/<option value="guide" selected="">Guide<\/option>/);
  });

  it('links to other pages with the filters kept', () => {
    const html = render({ topic: 'cost-optimization', page: '1' });
    expect(html).toContain('Showing 1–5 of 5 resources');
    expect(html).not.toContain('aria-label="Pagination"');

    const paged = render({ page: '2' });
    expect(paged).toContain('href="/resources"'); // page 1 drops the param
    expect(paged).toContain('href="/resources?page=3"');
    expect(paged).toContain('aria-current="page"');
  });

  it('ignores filter values the block does not offer', () => {
    const html = render({ type: '<script>' });
    expect(html).toContain('Showing 1–6 of 14 resources');
    expect(html).not.toContain('<script>');
  });
});
