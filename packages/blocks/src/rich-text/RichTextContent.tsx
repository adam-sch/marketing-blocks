import type {
  InlineNode,
  ListNode,
  Mark,
  RichText,
  RichTextNode,
  TextNode,
} from '@marketing-blocks/content';
import type { ReactNode } from 'react';
import { type BlockComponents, resolveComponents } from '../components.js';
import { cx } from '../lib/cx.js';
import { ButtonGroup } from '../ui/ButtonLink.js';

/*
 * Rich text is static, ordered content with no ids, so list positions are
 * stable keys here.
 */

const markTags: Record<Mark, (children: ReactNode) => ReactNode> = {
  bold: (children) => <strong className="font-bold text-ink">{children}</strong>,
  italic: (children) => <em>{children}</em>,
  code: (children) => (
    <code className="rounded bg-band px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
      {children}
    </code>
  ),
  strikethrough: (children) => <s>{children}</s>,
};

function renderText(node: TextNode): ReactNode {
  return (node.marks ?? []).reduce<ReactNode>(
    (children, mark) => markTags[mark](children),
    node.text,
  );
}

const linkClass =
  'rounded-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-strong focus-visible:outline-2 focus-visible:outline-heading focus-visible:outline-offset-2';

function renderInlineNode(node: InlineNode, key: number, { Link }: BlockComponents): ReactNode {
  switch (node.type) {
    case 'text':
      return <span key={key}>{renderText(node)}</span>;
    case 'link':
      return (
        <Link key={key} href={node.href} className={linkClass}>
          {node.children.map((child, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static content, see note above.
            <span key={index}>{renderText(child)}</span>
          ))}
        </Link>
      );
    case 'lineBreak':
      return <br key={key} />;
  }
}

function renderInline(nodes: InlineNode[], components: BlockComponents): ReactNode {
  return nodes.map((node, index) => renderInlineNode(node, index, components));
}

function renderList(list: ListNode, components: BlockComponents, depth: number): ReactNode {
  const Tag = list.ordered ? 'ol' : 'ul';
  return (
    <Tag
      className={cx(
        'space-y-2 pl-6',
        list.ordered ? 'list-decimal' : 'list-disc',
        depth > 0 ? 'mt-2' : 'my-6',
        'marker:text-accent',
      )}
    >
      {list.items.map((item, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static content, see note above.
        <li key={index} className="pl-1">
          {renderInline(item.children, components)}
          {item.sublist && renderList(item.sublist, components, depth + 1)}
        </li>
      ))}
    </Tag>
  );
}

const headingClasses = {
  2: 'mt-12 mb-4 text-3xl',
  3: 'mt-10 mb-3 text-2xl',
  4: 'mt-8 mb-3 text-xl',
  5: 'mt-6 mb-2 text-lg',
  6: 'mt-6 mb-2 text-base',
} as const;

function renderNode(node: RichTextNode, components: BlockComponents): ReactNode {
  switch (node.type) {
    case 'paragraph':
      return <p className="my-5">{renderInline(node.children, components)}</p>;
    case 'heading': {
      const Tag = `h${node.level}` as const;
      return (
        <Tag
          className={cx(
            'font-heading font-semibold text-heading tracking-tight first:mt-0',
            headingClasses[node.level],
          )}
        >
          {renderInline(node.children, components)}
        </Tag>
      );
    }
    case 'list':
      return renderList(node, components, 0);
    case 'quote':
      return (
        <figure className="my-8 border-highlight border-l-4 pl-6">
          <blockquote className="font-display text-heading text-xl">
            {node.children.map((paragraph, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static content, see note above.
              <p key={index}>{renderInline(paragraph.children, components)}</p>
            ))}
          </blockquote>
          {node.citation && (
            <figcaption className="mt-3 text-muted text-sm">{node.citation}</figcaption>
          )}
        </figure>
      );
    case 'image':
      return (
        <figure className="my-8">
          <components.Image image={node.image} className="h-auto w-full rounded-xl" />
          {node.caption && (
            <figcaption className="mt-3 text-center text-muted text-sm">{node.caption}</figcaption>
          )}
        </figure>
      );
    case 'buttons':
      return <ButtonGroup ctas={node.buttons} Link={components.Link} className="my-8" />;
  }
}

export interface RichTextContentProps {
  content: RichText;
  components?: Partial<BlockComponents> | undefined;
  className?: string;
}

/** Renders the shared rich-text tree with the library's typography. */
export function RichTextContent({ content, components, className }: RichTextContentProps) {
  const resolved = resolveComponents(components);
  return (
    <div
      className={cx(
        'text-lg text-ink leading-relaxed [&>:first-child]:mt-0 [&>:last-child]:mb-0',
        className,
      )}
    >
      {content.map((node, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static content, see note above.
        <RichTextNodeView key={index} node={node} components={resolved} />
      ))}
    </div>
  );
}

function RichTextNodeView({
  node,
  components,
}: {
  node: RichTextNode;
  components: BlockComponents;
}) {
  return renderNode(node, components);
}
