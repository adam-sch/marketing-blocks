import type { QuoteBlock } from '@marketing-blocks/content';
import { type BlockProps, resolveComponents } from '../../components.js';
import { Section } from '../../ui/Section.js';

/** A single customer quote with attribution. */
export function Quote({ block, components }: BlockProps<QuoteBlock>) {
  const { Image } = resolveComponents(components);
  const detail = [block.role, block.company].filter(Boolean).join(', ');

  return (
    <Section anchor={block.anchor} width="narrow">
      <figure className="text-center">
        <span
          aria-hidden="true"
          className="block font-display text-7xl text-highlight leading-none"
        >
          &ldquo;
        </span>
        <blockquote className="mt-2 text-balance font-display font-medium text-2xl text-heading leading-snug sm:text-3xl">
          <p>{block.quote}</p>
        </blockquote>
        <figcaption className="mt-10 flex items-center justify-center gap-4">
          {block.avatar && (
            <Image image={block.avatar} className="size-14 rounded-full bg-band object-cover" />
          )}
          <div className="text-left">
            <div className="font-heading font-semibold text-heading">{block.name}</div>
            {detail && <div className="text-muted">{detail}</div>}
          </div>
        </figcaption>
      </figure>
    </Section>
  );
}
