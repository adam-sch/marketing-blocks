import type {
  ButtonsNode,
  Cta,
  HeadingNode,
  ImageNode,
  ListItem,
  ListNode,
  ParagraphNode,
  QuoteNode,
  RichTextNode,
} from '@marketing-blocks/content';
import { compact, type Draft, opt, optText } from './common.js';
import { htmlToText, isBlankHtml, parseInlineHtml } from './html.js';
import type { BlockNode } from './tree.js';

/** The core blocks that map to rich text. Anything else inside rich text is dropped. */
export const RICH_TEXT_BLOCKS = new Set([
  'core/paragraph',
  'core/heading',
  'core/list',
  'core/quote',
  'core/image',
  'core/buttons',
]);

const attr = (node: BlockNode, name: string) => node.block.attributes?.[name] ?? undefined;
const text = (node: BlockNode, name: string) => {
  const value = attr(node, name);
  return typeof value === 'string' ? value : undefined;
};

/** A number attribute that WordPress may return as a string, such as an image's width. */
function int(value: unknown): number | undefined {
  const number = typeof value === 'string' ? Number.parseInt(value, 10) : value;
  return typeof number === 'number' && Number.isInteger(number) && number > 0 ? number : undefined;
}

function paragraph(node: BlockNode): ParagraphNode | undefined {
  const content = text(node, 'content');
  return isBlankHtml(content)
    ? undefined
    : { type: 'paragraph', children: parseInlineHtml(content) };
}

function heading(node: BlockNode): HeadingNode {
  // The page's h1 belongs to the hero or page title, so h1 becomes h2.
  const level = Math.min(Math.max(int(attr(node, 'level')) ?? 2, 2), 6) as HeadingNode['level'];
  return { type: 'heading', level, children: parseInlineHtml(text(node, 'content')) };
}

/**
 * A list item's `content` attribute includes the HTML of any nested list,
 * so it is cut at the first nested `<ul` or `<ol`. The nested list comes from
 * the item's inner `core/list` block instead.
 */
function listItem(node: BlockNode): Draft<ListItem> {
  const content = text(node, 'content') ?? '';
  const nested = content.search(/<(?:ul|ol)[\s>]/i);
  const sublist = node.children.find((child) => child.block.name === 'core/list');
  return compact({
    children: parseInlineHtml(nested === -1 ? content : content.slice(0, nested).trimEnd()),
    sublist: sublist ? list(sublist) : undefined,
  });
}

function list(node: BlockNode): Draft<ListNode> {
  return {
    type: 'list',
    ordered: attr(node, 'ordered') === true,
    items: node.children.filter((child) => child.block.name === 'core/list-item').map(listItem),
  };
}

function quote(node: BlockNode): Draft<QuoteNode> {
  return compact({
    type: 'quote' as const,
    children: node.children.flatMap((child) => {
      const mapped = child.block.name === 'core/paragraph' ? paragraph(child) : undefined;
      return mapped ? [mapped] : [];
    }),
    citation: optText(htmlToText(text(node, 'citation'))),
  });
}

function image(node: BlockNode): Draft<ImageNode> {
  const details = node.block.mediaDetails;
  return compact({
    type: 'image' as const,
    image: compact({
      src: text(node, 'url'),
      alt: text(node, 'alt') ?? '',
      width: int(attr(node, 'width')) ?? opt(details?.width),
      height: int(attr(node, 'height')) ?? opt(details?.height),
    }),
    caption: optText(htmlToText(text(node, 'caption'))),
  });
}

function buttons(node: BlockNode): Draft<ButtonsNode> {
  return {
    type: 'buttons',
    buttons: node.children
      .filter((child) => child.block.name === 'core/button')
      .map(
        (child): Draft<Cta> =>
          compact({ label: optText(htmlToText(text(child, 'text'))), href: text(child, 'url') }),
      ),
  };
}

function richTextNode(node: BlockNode): Draft<RichTextNode> | undefined {
  switch (node.block.name) {
    case 'core/paragraph':
      return paragraph(node);
    case 'core/heading':
      return heading(node);
    case 'core/list':
      return list(node);
    case 'core/quote':
      return quote(node);
    case 'core/image':
      return image(node);
    case 'core/buttons':
      return buttons(node);
    default:
      return undefined;
  }
}

/** Maps a run of core blocks to rich text. Empty paragraphs and unsupported blocks are dropped. */
export function mapRichText(nodes: readonly BlockNode[]): Draft<RichTextNode>[] {
  return nodes.flatMap((node) => {
    const mapped = richTextNode(node);
    return mapped ? [mapped] : [];
  });
}
