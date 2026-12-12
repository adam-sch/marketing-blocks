import { richTextSchema } from '@marketing-blocks/content';
import { describe, expect, it } from 'vitest';
import {
  mapInline,
  mapPortableText,
  type PortableTextBlock,
  type PortableTextNode,
} from './portable-text.js';

const context = { homePageId: 'page-home' };
let counter = 0;

function block(text: string, extra: Partial<PortableTextBlock> = {}): PortableTextBlock {
  counter += 1;
  return {
    _type: 'block',
    _key: `b${counter}`,
    style: 'normal',
    markDefs: [],
    children: [{ _type: 'span', text, marks: [] }],
    ...extra,
  };
}

const bullet = (text: string, level = 1) => block(text, { listItem: 'bullet', level });
const number = (text: string, level = 1) => block(text, { listItem: 'number', level });
const item = (text: string) => ({ children: [{ type: 'text', text }] });

function map(nodes: PortableTextNode[]) {
  const result = mapPortableText(nodes, context);
  // Everything the mapper produces must be valid rich text.
  expect(richTextSchema.safeParse(result).success).toBe(true);
  return result;
}

describe('mapInline', () => {
  it('maps decorators to marks and drops unknown ones', () => {
    expect(
      mapInline({
        children: [
          { _type: 'span', text: 'a', marks: ['strong', 'em'] },
          { _type: 'span', text: 'b', marks: ['code', 'strike-through', 'underline'] },
        ],
      }),
    ).toEqual([
      { type: 'text', text: 'a', marks: ['bold', 'italic'] },
      { type: 'text', text: 'b', marks: ['code', 'strikethrough'] },
    ]);
  });

  it('turns newlines into line breaks', () => {
    expect(mapInline({ children: [{ _type: 'span', text: 'one\ntwo\n' }] })).toEqual([
      { type: 'text', text: 'one' },
      { type: 'lineBreak' },
      { type: 'text', text: 'two' },
      { type: 'lineBreak' },
    ]);
  });

  it('groups adjacent spans with the same link into one link', () => {
    expect(
      mapInline({
        markDefs: [
          { _key: 'a', _type: 'link', href: '/a' },
          { _key: 'b', _type: 'link', href: '/b' },
        ],
        children: [
          { _type: 'span', text: 'one', marks: ['a'] },
          { _type: 'span', text: ' two', marks: ['a', 'strong'] },
          { _type: 'span', text: 'three', marks: ['b'] },
        ],
      }),
    ).toEqual([
      {
        type: 'link',
        href: '/a',
        children: [
          { type: 'text', text: 'one' },
          { type: 'text', text: ' two', marks: ['bold'] },
        ],
      },
      { type: 'link', href: '/b', children: [{ type: 'text', text: 'three' }] },
    ]);
  });

  it('keeps link text on one line and ignores links without a URL', () => {
    expect(
      mapInline({
        markDefs: [
          { _key: 'a', _type: 'link', href: '/a' },
          { _key: 'b', _type: 'link', href: null },
        ],
        children: [
          { _type: 'span', text: 'x\ny', marks: ['a'] },
          { _type: 'span', text: 'plain', marks: ['b'] },
        ],
      }),
    ).toEqual([
      { type: 'link', href: '/a', children: [{ type: 'text', text: 'x y' }] },
      { type: 'text', text: 'plain' },
    ]);
  });

  it('skips empty spans', () => {
    expect(mapInline({ children: [{ _type: 'span', text: '' }, { _type: 'span' }] })).toEqual([]);
  });
});

describe('mapPortableText', () => {
  it('maps paragraphs and headings, dropping empty lines', () => {
    expect(
      map([
        block('Title', { style: 'h2' }),
        block(''),
        block('Body'),
        block('Small', { style: 'h6' }),
      ]),
    ).toEqual([
      { type: 'heading', level: 2, children: [{ type: 'text', text: 'Title' }] },
      { type: 'paragraph', children: [{ type: 'text', text: 'Body' }] },
      { type: 'heading', level: 6, children: [{ type: 'text', text: 'Small' }] },
    ]);
  });

  it('folds flat list blocks into nested lists', () => {
    expect(
      map([
        number('one'),
        number('two'),
        bullet('two a', 2),
        bullet('two b', 2),
        number('three'),
        block('after'),
      ]),
    ).toEqual([
      {
        type: 'list',
        ordered: true,
        items: [
          item('one'),
          {
            ...item('two'),
            sublist: { type: 'list', ordered: false, items: [item('two a'), item('two b')] },
          },
          item('three'),
        ],
      },
      { type: 'paragraph', children: [{ type: 'text', text: 'after' }] },
    ]);
  });

  it('handles three levels and climbing back out', () => {
    expect(map([bullet('a'), bullet('b', 2), bullet('c', 3), bullet('d')])).toEqual([
      {
        type: 'list',
        ordered: false,
        items: [
          {
            ...item('a'),
            sublist: {
              type: 'list',
              ordered: false,
              items: [
                {
                  ...item('b'),
                  sublist: { type: 'list', ordered: false, items: [item('c')] },
                },
              ],
            },
          },
          item('d'),
        ],
      },
    ]);
  });

  it('starts a new list when the list kind changes at the same level', () => {
    expect(map([bullet('a'), number('1')])).toEqual([
      { type: 'list', ordered: false, items: [item('a')] },
      { type: 'list', ordered: true, items: [item('1')] },
    ]);
  });

  it('folds a list that starts indented, and joins mixed kinds in one sublist', () => {
    expect(map([bullet('deep', 2)])).toEqual([
      { type: 'list', ordered: false, items: [item('deep')] },
    ]);
    expect(map([bullet('a'), bullet('b', 2), number('c', 2)])).toEqual([
      {
        type: 'list',
        ordered: false,
        items: [
          {
            ...item('a'),
            sublist: { type: 'list', ordered: false, items: [item('b'), item('c')] },
          },
        ],
      },
    ]);
  });

  it('maps quotes, images, and buttons', () => {
    expect(
      map([
        {
          _type: 'richTextQuote',
          _key: 'q',
          body: [block('Said'), block('')],
          citation: 'Someone',
        },
        {
          _type: 'richTextImage',
          _key: 'i',
          image: {
            url: 'https://cdn.sanity.io/x.png',
            dimensions: { width: 10, height: 20 },
            lqip: null,
            crop: null,
            alt: 'X',
            decorative: false,
          },
          caption: null,
        },
        { _type: 'richTextImage', _key: 'empty', image: null },
        {
          _type: 'richTextButtons',
          _key: 'b',
          buttons: [
            { label: 'Home', href: null, page: { _id: 'page-home', slug: 'home' } },
            { label: 'Docs', href: '/docs', page: null },
          ],
        },
      ]),
    ).toEqual([
      {
        type: 'quote',
        children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Said' }] }],
        citation: 'Someone',
      },
      {
        type: 'image',
        image: { src: 'https://cdn.sanity.io/x.png', alt: 'X', width: 10, height: 20 },
      },
      {
        type: 'buttons',
        buttons: [
          { label: 'Home', href: '/' },
          { label: 'Docs', href: '/docs' },
        ],
      },
    ]);
  });

  it('returns an empty tree for missing content', () => {
    expect(mapPortableText(null, context)).toEqual([]);
  });
});
