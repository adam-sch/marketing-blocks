import { describe, expect, it } from 'vitest';
import { buildMenuTree, menuHref } from './site.js';

describe('menuHref', () => {
  const base = 'https://cms.example.com';

  it('turns links to WordPress content into root-relative paths', () => {
    expect(menuHref('https://cms.example.com/pricing/', base)).toBe('/pricing');
    expect(menuHref('https://cms.example.com/', `${base}/`)).toBe('/');
    expect(menuHref('https://cms.example.com/a/b/?x=1', base)).toBe('/a/b/?x=1');
  });

  it('passes custom links through', () => {
    expect(menuHref('/signup', base)).toBe('/signup');
    expect(menuHref('https://cms.example.community/x', base)).toBe(
      'https://cms.example.community/x',
    );
    expect(menuHref('mailto:hi@example.com', base)).toBe('mailto:hi@example.com');
    expect(menuHref(null, base)).toBeUndefined();
  });
});

describe('buildMenuTree', () => {
  it('nests children and sorts siblings by order', () => {
    const item = (id: string, parentId: string | null, order: number) => ({
      id,
      parentId,
      order,
      label: id,
      url: `/${id}`,
      description: null,
    });
    const tree = buildMenuTree([
      item('b1', 'b', 2),
      item('b', null, 2),
      item('a', null, 1),
      item('b0', 'b', 1),
    ]);
    expect(tree.map((node) => [node.item.id, node.children.map((child) => child.item.id)])).toEqual(
      [
        ['a', []],
        ['b', ['b0', 'b1']],
      ],
    );
  });
});
