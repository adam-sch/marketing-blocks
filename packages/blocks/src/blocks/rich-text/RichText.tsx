import type { RichTextBlock } from '@marketing-blocks/content';
import type { BlockProps } from '../../components.js';
import { RichTextContent } from '../../rich-text/RichTextContent.js';
import { Section } from '../../ui/Section.js';

/** Long-form copy from Portable Text or Gutenberg, in a readable column. */
export function RichText({ block, components }: BlockProps<RichTextBlock>) {
  return (
    <Section anchor={block.anchor} width="narrow">
      <RichTextContent content={block.content} components={components} />
    </Section>
  );
}
