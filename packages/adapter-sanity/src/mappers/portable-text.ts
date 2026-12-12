import type {
  HeadingNode,
  InlineNode,
  ListItem,
  ListNode,
  Mark,
  ParagraphNode,
  RichText,
  RichTextNode,
  TextNode,
} from '@marketing-blocks/content';
import { compact, type Draft, type MapContext, mapArray, opt } from './common.js';
import { mapImage, type SanityImageResult } from './image.js';
import { mapLink, type SanityLinkResult } from './link.js';

/*
 * Portable Text to the shared rich-text tree.
 *
 * Portable Text stores lists flat: each list item is its own block with a
 * `listItem` kind and a nesting `level`. The tree nests them, so consecutive
 * list blocks are folded back into lists and sublists here.
 */

export interface PortableTextSpan {
  _type: 'span';
  text?: string;
  marks?: string[];
}

export interface PortableTextMarkDef {
  _key: string;
  _type: string;
  href?: string | null;
}

export interface PortableTextBlock {
  _type: 'block';
  _key: string;
  style?: string;
  listItem?: string;
  level?: number;
  children?: PortableTextSpan[];
  markDefs?: PortableTextMarkDef[] | null;
}

export interface PortableTextQuote {
  _type: 'richTextQuote';
  _key: string;
  body?: PortableTextBlock[] | null;
  citation?: string | null;
}

export interface PortableTextImage {
  _type: 'richTextImage';
  _key: string;
  image?: SanityImageResult | null;
  caption?: string | null;
}

export interface PortableTextButtons {
  _type: 'richTextButtons';
  _key: string;
  buttons?: SanityLinkResult[] | null;
}

export type PortableTextNode =
  | PortableTextBlock
  | PortableTextQuote
  | PortableTextImage
  | PortableTextButtons;

/** Portable Text decorator names and the marks they map to. */
const decorators: Record<string, Mark> = {
  strong: 'bold',
  em: 'italic',
  code: 'code',
  'strike-through': 'strikethrough',
};

const headingLevels: Record<string, HeadingNode['level']> = {
  h2: 2,
  h3: 3,
  h4: 4,
  h5: 5,
  h6: 6,
};

function textNode(text: string, marks: Mark[]): TextNode {
  return marks.length > 0 ? { type: 'text', text, marks } : { type: 'text', text };
}

/** Splits text on newlines (Shift+Enter in the Studio) into text and line-break nodes. */
function textWithBreaks(text: string, marks: Mark[]): InlineNode[] {
  return text.split('\n').flatMap((line, index): InlineNode[] => {
    const nodes: InlineNode[] = index > 0 ? [{ type: 'lineBreak' }] : [];
    return line ? [...nodes, textNode(line, marks)] : nodes;
  });
}

/**
 * Maps a block's spans to inline nodes. Adjacent spans inside the same link
 * annotation become one link node with several text children, so
 * "**Contact** our team" stays a single link.
 */
export function mapInline(block: Pick<PortableTextBlock, 'children' | 'markDefs'>): InlineNode[] {
  const links = new Map(
    (block.markDefs ?? [])
      .filter((def) => def._type === 'link' && def.href)
      .map((def) => [def._key, def.href as string]),
  );
  const nodes: InlineNode[] = [];
  let openLinkKey: string | undefined;

  for (const span of block.children ?? []) {
    if (span._type !== 'span' || !span.text) continue;
    const marks = (span.marks ?? []).flatMap((mark) => {
      const decorator = decorators[mark];
      return decorator ? [decorator] : [];
    });
    const linkKey = span.marks?.find((mark) => links.has(mark));
    const href = linkKey ? links.get(linkKey) : undefined;

    if (linkKey && href) {
      // Links hold text only, so a line break inside one becomes a space.
      const child = textNode(span.text.replaceAll('\n', ' '), marks);
      const last = nodes.at(-1);
      if (last?.type === 'link' && openLinkKey === linkKey) {
        last.children.push(child);
      } else {
        nodes.push({ type: 'link', href, children: [child] });
      }
      openLinkKey = linkKey;
    } else {
      nodes.push(...textWithBreaks(span.text, marks));
      openLinkKey = undefined;
    }
  }
  return nodes;
}

function isListBlock(node: PortableTextNode | undefined): node is PortableTextBlock {
  return node?._type === 'block' && Boolean(node.listItem);
}

function levelOf(block: PortableTextBlock): number {
  return block.level ?? 1;
}

/**
 * Folds consecutive list blocks, starting at `start`, into one list at
 * `level`. Deeper items become the previous item's sublist. Returns the list
 * and the index of the first block after it.
 */
function foldList(nodes: PortableTextNode[], start: number, level: number): [ListNode, number] {
  const first = nodes[start] as PortableTextBlock;
  const list: ListNode = { type: 'list', ordered: first.listItem === 'number', items: [] };
  let index = start;

  while (index < nodes.length) {
    const node = nodes[index];
    if (!isListBlock(node) || levelOf(node) < level) break;

    if (levelOf(node) > level) {
      const [sublist, next] = foldList(nodes, index, levelOf(node));
      const parent = list.items.at(-1);
      if (!parent) {
        list.items.push({ children: [], sublist });
      } else if (parent.sublist) {
        parent.sublist.items.push(...sublist.items);
      } else {
        parent.sublist = sublist;
      }
      index = next;
      continue;
    }

    // Switching between bulleted and numbered at the same level starts a new list.
    if ((node.listItem === 'number') !== list.ordered) break;
    const item: ListItem = { children: mapInline(node) };
    list.items.push(item);
    index += 1;
  }

  return [list, index];
}

function mapTextBlock(block: PortableTextBlock): ParagraphNode | HeadingNode | undefined {
  const children = mapInline(block);
  if (children.length === 0) return undefined; // Empty lines in the Studio.
  const level = block.style ? headingLevels[block.style] : undefined;
  return level ? { type: 'heading', level, children } : { type: 'paragraph', children };
}

function mapParagraphs(blocks: PortableTextBlock[] | null | undefined): ParagraphNode[] {
  return mapArray(blocks, (block) => {
    const children = mapInline(block);
    return children.length > 0 ? { type: 'paragraph' as const, children } : undefined;
  });
}

export function mapPortableText(
  nodes: PortableTextNode[] | null | undefined,
  context: MapContext,
): Draft<RichText> {
  const content = nodes ?? [];
  const result: Draft<RichTextNode>[] = [];
  let index = 0;

  while (index < content.length) {
    const node = content[index] as PortableTextNode;

    if (node._type === 'block' && node.listItem) {
      const [list, next] = foldList(content, index, levelOf(node));
      result.push(list);
      index = next;
      continue;
    }
    index += 1;

    switch (node._type) {
      case 'block': {
        const mapped = mapTextBlock(node);
        if (mapped) result.push(mapped);
        break;
      }
      case 'richTextQuote':
        result.push(
          compact({
            type: 'quote' as const,
            children: mapParagraphs(node.body),
            citation: opt(node.citation),
          }),
        );
        break;
      case 'richTextImage': {
        const image = mapImage(node.image);
        if (image)
          result.push(compact({ type: 'image' as const, image, caption: opt(node.caption) }));
        break;
      }
      case 'richTextButtons':
        result.push({
          type: 'buttons',
          buttons: mapArray(node.buttons, (button) => mapLink(button, context)),
        });
        break;
    }
  }
  return result;
}
