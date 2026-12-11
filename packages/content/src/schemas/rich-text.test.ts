import { describe, expect, expectTypeOf, it } from 'vitest';
import { type ListItem, type ListNode, richTextSchema } from './rich-text.js';

describe('richTextSchema', () => {
  it('accepts nested lists to any depth', () => {
    const content = [
      {
        type: 'list',
        ordered: false,
        items: [
          {
            children: [{ type: 'text', text: 'One' }],
            sublist: {
              type: 'list',
              ordered: true,
              items: [
                {
                  children: [{ type: 'text', text: 'One.a' }],
                  sublist: {
                    type: 'list',
                    ordered: false,
                    items: [{ children: [{ type: 'text', text: 'One.a.i' }] }],
                  },
                },
              ],
            },
          },
        ],
      },
    ];
    expect(richTextSchema.safeParse(content).success).toBe(true);
    expectTypeOf<ListItem['sublist']>().toEqualTypeOf<ListNode | undefined>();
  });

  it('rejects an invalid node deep inside a nested list', () => {
    const content = [
      {
        type: 'list',
        ordered: false,
        items: [
          {
            children: [{ type: 'text', text: 'One' }],
            sublist: {
              type: 'list',
              ordered: false,
              items: [{ children: [{ type: 'link', href: 'javascript:x', children: [] }] }],
            },
          },
        ],
      },
    ];
    const result = richTextSchema.safeParse(content);
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path.slice(0, 4)).toEqual([0, 'items', 0, 'sublist']);
  });

  it('keeps headings between h2 and h6', () => {
    const heading = (level: number) => [
      { type: 'heading', level, children: [{ type: 'text', text: 'Title' }] },
    ];
    expect(richTextSchema.safeParse(heading(2)).success).toBe(true);
    expect(richTextSchema.safeParse(heading(6)).success).toBe(true);
    expect(richTextSchema.safeParse(heading(1)).success).toBe(false);
    expect(richTextSchema.safeParse(heading(7)).success).toBe(false);
  });

  it('rejects unknown marks', () => {
    const content = [
      { type: 'paragraph', children: [{ type: 'text', text: 'x', marks: ['blink'] }] },
    ];
    expect(richTextSchema.safeParse(content).success).toBe(false);
  });
});
