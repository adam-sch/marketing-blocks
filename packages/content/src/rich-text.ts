import type { InlineNode, ListNode, RichText, RichTextNode } from './schemas/rich-text.js';

function inlineNodeText(node: InlineNode): string {
  switch (node.type) {
    case 'text':
      return node.text;
    case 'link':
      return node.children.map((text) => text.text).join('');
    case 'lineBreak':
      return '\n';
  }
}

function inlineText(children: InlineNode[]): string {
  return children.map(inlineNodeText).join('');
}

function listText(list: ListNode, depth: number): string {
  return list.items
    .map((item, index) => {
      const marker = list.ordered ? `${index + 1}.` : '-';
      const line = `${'  '.repeat(depth)}${marker} ${inlineText(item.children)}`;
      return item.sublist ? `${line}\n${listText(item.sublist, depth + 1)}` : line;
    })
    .join('\n');
}

function nodeText(node: RichTextNode): string {
  switch (node.type) {
    case 'paragraph':
    case 'heading':
      return inlineText(node.children);
    case 'list':
      return listText(node, 0);
    case 'quote':
      return node.children.map((paragraph) => inlineText(paragraph.children)).join('\n');
    case 'image':
      return node.caption ?? '';
    case 'buttons':
      return node.buttons.map((button) => button.label).join(' ');
  }
}

/**
 * Flattens rich text to plain text, one block per paragraph. Used for
 * structured data (FAQ answers in JSON-LD) and meta descriptions.
 */
export function richTextToPlainText(content: RichText): string {
  return content
    .map(nodeText)
    .filter((text) => text.trim() !== '')
    .join('\n\n');
}
