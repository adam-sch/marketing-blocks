import type { InlineNode, Mark, TextNode } from '@marketing-blocks/content';

/*
 * Gutenberg stores rich text attributes (paragraph content, list items,
 * captions) as HTML. This is a small tokenizer for the inline subset the
 * normalized model supports: bold, italic, code, strikethrough, links and line
 * breaks. Other tags are dropped and their text kept, so formatting the model
 * can't represent degrades to plain text instead of failing validation.
 */

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  copy: '©',
  reg: '®',
  trade: '™',
};

/** Decodes HTML character references. Unknown named references are left as written. */
export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, ref: string) => {
    if (ref[0] === '#') {
      const code =
        ref[1] === 'x' || ref[1] === 'X'
          ? Number.parseInt(ref.slice(2), 16)
          : Number.parseInt(ref.slice(1), 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[ref.toLowerCase()] ?? match;
  });
}

const MARK_TAGS: Record<string, Mark> = {
  strong: 'bold',
  b: 'bold',
  em: 'italic',
  i: 'italic',
  code: 'code',
  s: 'strikethrough',
  del: 'strikethrough',
};

const TOKEN = /<(\/?)([a-z][a-z0-9-]*)((?:\s[^>]*)?)\/?>|<!--[\s\S]*?-->|([^<]+)|</gi;

function attribute(attributes: string, name: string): string | undefined {
  const match = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(
    attributes,
  );
  if (!match) return undefined;
  return decodeEntities(match[1] ?? match[2] ?? match[3] ?? '');
}

const sameMarks = (a: Mark[] | undefined, b: Mark[] | undefined) =>
  (a ?? []).join() === (b ?? []).join();

/** Appends text, merging it into the previous node when the marks match. */
function pushText(nodes: (InlineNode | TextNode)[], text: string, marks: Mark[]): void {
  if (text === '') return;
  const last = nodes.at(-1);
  if (last?.type === 'text' && sameMarks(last.marks, marks)) {
    last.text += text;
    return;
  }
  nodes.push(marks.length > 0 ? { type: 'text', text, marks: [...marks] } : { type: 'text', text });
}

/** Parses inline HTML into normalized inline nodes. */
export function parseInlineHtml(html: string | null | undefined): InlineNode[] {
  const nodes: InlineNode[] = [];
  if (!html) return nodes;
  /** Open mark tags, outermost first. A mark may be open twice (`<b><strong>`). */
  const open: { tag: string; mark: Mark }[] = [];
  let link: { href: string; children: TextNode[] } | null = null;

  const marks = (): Mark[] => [...new Set(open.map((entry) => entry.mark))];

  for (const match of html.matchAll(TOKEN)) {
    const [whole, closing, rawTag, attributes = '', text] = match;
    if (text !== undefined || whole === '<') {
      const decoded = decodeEntities(text ?? whole);
      if (link) pushText(link.children, decoded, marks());
      else pushText(nodes, decoded, marks());
      continue;
    }
    if (rawTag === undefined) continue; // comment
    const tag = rawTag.toLowerCase();
    const mark = MARK_TAGS[tag];
    if (mark) {
      if (closing) {
        const index = open.findLastIndex((entry) => entry.tag === tag);
        if (index !== -1) open.splice(index, 1);
      } else {
        open.push({ tag, mark });
      }
    } else if (tag === 'br' && !closing) {
      if (link) pushText(link.children, '\n', marks());
      else nodes.push({ type: 'lineBreak' });
    } else if (tag === 'a') {
      if (!closing && !link) {
        link = { href: attribute(attributes, 'href') ?? '', children: [] };
      } else if (closing && link) {
        if (link.children.length > 0) nodes.push({ type: 'link', ...link });
        link = null;
      }
    }
  }
  if (link && link.children.length > 0) nodes.push({ type: 'link', ...link });
  return nodes;
}

/** The plain text of inline HTML, with tags dropped and references decoded. */
export function htmlToText(html: string | null | undefined): string {
  return parseInlineHtml(html)
    .map((node) => {
      if (node.type === 'text') return node.text;
      if (node.type === 'link') return node.children.map((child) => child.text).join('');
      return '\n';
    })
    .join('');
}

/** True when the HTML holds no visible text, such as an empty paragraph. */
export function isBlankHtml(html: string | null | undefined): boolean {
  return htmlToText(html).trim() === '';
}
