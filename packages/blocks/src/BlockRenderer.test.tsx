import { kitchenSinkPage, resourceListBlock } from '@marketing-blocks/content/fixtures';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { BlockRenderer } from './BlockRenderer.js';
import { sampleResourceResults } from './story-helpers.js';

describe('BlockRenderer', () => {
  const resources = { [resourceListBlock.key]: sampleResourceResults(resourceListBlock, {}) };

  it('renders every block on the kitchen-sink page in order', () => {
    const html = renderToStaticMarkup(
      <BlockRenderer
        blocks={kitchenSinkPage.blocks}
        pathname="/kitchen-sink"
        resources={resources}
      />,
    );
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.match(/<section/g)).toHaveLength(kitchenSinkPage.blocks.length);
    expect(html.indexOf('<h1')).toBeLessThan(html.indexOf('Everything a platform team needs'));
  });

  it('only gives the first block LCP priority', () => {
    const [hero] = kitchenSinkPage.blocks;
    if (hero?.type !== 'hero') throw new Error('expected a hero first');
    const second = { ...hero, key: 'second-hero' };

    const first = renderToStaticMarkup(<BlockRenderer blocks={[hero]} pathname="/" />);
    expect(first).toContain('fetchPriority="high"');

    const later = renderToStaticMarkup(
      <BlockRenderer blocks={[kitchenSinkPage.blocks[1] ?? hero, second]} pathname="/" />,
    );
    expect(later).not.toContain('fetchPriority="high"');
  });

  it('counts positions from firstIndex when a page renders blocks in groups', () => {
    const [hero] = kitchenSinkPage.blocks;
    if (hero?.type !== 'hero') throw new Error('expected a hero first');

    const laterGroup = renderToStaticMarkup(
      <BlockRenderer blocks={[hero]} pathname="/" firstIndex={3} />,
    );
    expect(laterGroup).not.toContain('fetchPriority="high"');
  });

  it('warns when a resource list has no results loaded', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderToStaticMarkup(<BlockRenderer blocks={[resourceListBlock]} pathname="/resources" />);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('loadResourceLists'));
    warn.mockRestore();
  });
});
