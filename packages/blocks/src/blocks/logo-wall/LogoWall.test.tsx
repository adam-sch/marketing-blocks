import { logoWallGrid, logoWallMarquee } from '@marketing-blocks/content/fixtures';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LogoWall } from './LogoWall.js';

describe('LogoWall (server render)', () => {
  it('renders one list of logos in grid mode', () => {
    const html = renderToStaticMarkup(<LogoWall block={logoWallGrid} />);
    expect(html.match(/<ul/g)).toHaveLength(1);
    expect(html.match(/<img/g)).toHaveLength(logoWallGrid.logos.length);
  });

  it('hides the duplicate marquee list from assistive tech', () => {
    const html = renderToStaticMarkup(<LogoWall block={logoWallMarquee} />);
    expect(html.match(/<ul/g)).toHaveLength(2);
    expect(html.match(/<ul aria-hidden="true"/g)).toHaveLength(1);
    expect(html).toContain('Pause animation');
  });
});
