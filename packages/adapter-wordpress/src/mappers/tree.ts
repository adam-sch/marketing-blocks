import type { WpEditorBlock } from '../types.js';

/** A block with its inner blocks, rebuilt from the flat list. */
export interface BlockNode {
  block: WpEditorBlock;
  children: BlockNode[];
}

/**
 * Rebuilds the block tree from `editorBlocks(flat: true)`, which lists every
 * block, inner blocks included, in document order with a `parentClientId`.
 * Blocks whose parent is missing are dropped.
 */
export function buildBlockTree(blocks: readonly WpEditorBlock[] | null | undefined): BlockNode[] {
  const roots: BlockNode[] = [];
  const byId = new Map<string, BlockNode>();
  const pending: [BlockNode, string][] = [];
  for (const block of blocks ?? []) {
    const node: BlockNode = { block, children: [] };
    if (block.clientId) byId.set(block.clientId, node);
    if (block.parentClientId) pending.push([node, block.parentClientId]);
    else roots.push(node);
  }
  for (const [node, parentId] of pending) byId.get(parentId)?.children.push(node);
  return roots;
}
