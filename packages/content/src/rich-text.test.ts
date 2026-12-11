import { describe, expect, it } from 'vitest';
import { richTextToPlainText } from './rich-text.js';
import type { RichText } from './schemas/rich-text.js';

describe('richTextToPlainText', () => {
  it('joins blocks with blank lines and keeps link text', () => {
    const content: RichText = [
      { type: 'heading', level: 2, children: [{ type: 'text', text: 'Title' }] },
      {
        type: 'paragraph',
        children: [
          { type: 'text', text: 'Read the ', marks: ['bold'] },
          { type: 'link', href: '/docs', children: [{ type: 'text', text: 'docs' }] },
          { type: 'lineBreak' },
          { type: 'text', text: 'today.' },
        ],
      },
    ];
    expect(richTextToPlainText(content)).toBe('Title\n\nRead the docs\ntoday.');
  });

  it('renders nested lists with markers and indentation', () => {
    const content: RichText = [
      {
        type: 'list',
        ordered: true,
        items: [
          {
            children: [{ type: 'text', text: 'First' }],
            sublist: {
              type: 'list',
              ordered: false,
              items: [{ children: [{ type: 'text', text: 'Nested' }] }],
            },
          },
          { children: [{ type: 'text', text: 'Second' }] },
        ],
      },
    ];
    expect(richTextToPlainText(content)).toBe('1. First\n  - Nested\n2. Second');
  });

  it('skips images without captions and empty paragraphs', () => {
    const content: RichText = [
      { type: 'paragraph', children: [] },
      { type: 'image', image: { src: '/a.png', alt: '', width: 1, height: 1 } },
      { type: 'quote', children: [{ type: 'paragraph', children: [{ type: 'text', text: 'Q' }] }] },
    ];
    expect(richTextToPlainText(content)).toBe('Q');
  });
});
