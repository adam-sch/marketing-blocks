import type { FaqBlock } from '@marketing-blocks/content';
import { ChevronDown } from 'lucide-react';
import type { BlockProps } from '../../components.js';
import { faqPageJsonLd, JsonLd } from '../../lib/json-ld.js';
import { RichTextContent } from '../../rich-text/RichTextContent.js';
import { Section } from '../../ui/Section.js';
import { headingId, SectionHeader } from '../../ui/SectionHeader.js';

export interface FaqProps extends BlockProps<FaqBlock> {
  /** Output FAQPage structured data. Turn off if the page already describes these questions elsewhere. */
  structuredData?: boolean;
}

/**
 * Questions and answers as native `<details>` disclosures, which open with
 * the keyboard and work without JavaScript. Outputs schema.org FAQPage
 * JSON-LD from the same content.
 */
export function Faq({ block, components, structuredData = true }: FaqProps) {
  const id = headingId(block.key);

  return (
    <Section anchor={block.anchor} labelledBy={block.heading ? id : undefined} width="narrow">
      <SectionHeader id={id} heading={block.heading} />
      <div className="divide-y divide-rule border-rule border-y">
        {block.items.map((item) => (
          <details key={item.question} className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-5 font-heading font-semibold text-heading text-lg focus-visible:outline-2 focus-visible:outline-heading focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown
                aria-hidden="true"
                className="size-5 shrink-0 text-accent transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <RichTextContent
              content={item.answer}
              components={components}
              className="pb-6 text-base text-muted"
            />
          </details>
        ))}
      </div>
      {structuredData && <JsonLd data={faqPageJsonLd(block.items)} />}
    </Section>
  );
}
