import { describe, expect, it } from 'vitest';
import { decodeEntities, htmlToText, isBlankHtml, parseInlineHtml } from './html.js';

describe('decodeEntities', () => {
  it('decodes named and numeric references', () => {
    expect(decodeEntities('a &amp; b &lt;c&gt; &#8217; &#x2014; &nbsp;')).toBe('a & b <c> ’ —  ');
  });

  it('leaves unknown references alone', () => {
    expect(decodeEntities('&bogus; &#xZZ;')).toBe('&bogus; &#xZZ;');
  });
});

describe('parseInlineHtml', () => {
  it('returns plain text as one node', () => {
    expect(parseInlineHtml('Hello world')).toEqual([{ type: 'text', text: 'Hello world' }]);
  });

  it('maps marks, keeping the nesting order', () => {
    expect(parseInlineHtml('a <strong><em>b</em></strong> <code>c</code> <s>d</s>')).toEqual([
      { type: 'text', text: 'a ' },
      { type: 'text', text: 'b', marks: ['bold', 'italic'] },
      { type: 'text', text: ' ' },
      { type: 'text', text: 'c', marks: ['code'] },
      { type: 'text', text: ' ' },
      { type: 'text', text: 'd', marks: ['strikethrough'] },
    ]);
  });

  it('treats b, i and del like strong, em and s', () => {
    expect(parseInlineHtml('<b>x</b><i>y</i><del>z</del>')).toEqual([
      { type: 'text', text: 'x', marks: ['bold'] },
      { type: 'text', text: 'y', marks: ['italic'] },
      { type: 'text', text: 'z', marks: ['strikethrough'] },
    ]);
  });

  it('maps links with marked children', () => {
    expect(
      parseInlineHtml('See <a href="/docs?a=1&amp;b=2" rel="x">the <strong>docs</strong></a>.'),
    ).toEqual([
      { type: 'text', text: 'See ' },
      {
        type: 'link',
        href: '/docs?a=1&b=2',
        children: [
          { type: 'text', text: 'the ' },
          { type: 'text', text: 'docs', marks: ['bold'] },
        ],
      },
      { type: 'text', text: '.' },
    ]);
  });

  it('maps line breaks', () => {
    expect(parseInlineHtml('one<br>two<br />three')).toEqual([
      { type: 'text', text: 'one' },
      { type: 'lineBreak' },
      { type: 'text', text: 'two' },
      { type: 'lineBreak' },
      { type: 'text', text: 'three' },
    ]);
  });

  it('drops unsupported tags but keeps their text, merging the pieces', () => {
    expect(parseInlineHtml('a <span class="x">b</span> <mark>c</mark>')).toEqual([
      { type: 'text', text: 'a b c' },
    ]);
  });

  it('drops empty links and comments', () => {
    expect(parseInlineHtml('<a href="/x"></a>a<!-- note -->b')).toEqual([
      { type: 'text', text: 'ab' },
    ]);
  });

  it('keeps a stray < as text', () => {
    expect(parseInlineHtml('1 < 2')).toEqual([{ type: 'text', text: '1 < 2' }]);
  });
});

describe('htmlToText and isBlankHtml', () => {
  it('flattens to text', () => {
    expect(htmlToText('<em>Hi</em> &amp; <a href="/">bye</a>')).toBe('Hi & bye');
  });

  it('spots blank HTML', () => {
    expect(isBlankHtml('')).toBe(true);
    expect(isBlankHtml(null)).toBe(true);
    expect(isBlankHtml(' <br> ')).toBe(true);
    expect(isBlankHtml('<strong>x</strong>')).toBe(false);
  });
});
