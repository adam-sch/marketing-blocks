import type { CtaBlock } from '@marketing-blocks/content';
import { type BlockProps, resolveComponents } from '../../components.js';
import { cx } from '../../lib/cx.js';
import { ButtonGroup } from '../../ui/ButtonLink.js';
import { Section } from '../../ui/Section.js';
import { headingId } from '../../ui/SectionHeader.js';

/** A closing call to action on a plain, light band, or accent background. */
export function Cta({ block, components }: BlockProps<CtaBlock>) {
  const { Link } = resolveComponents(components);
  const id = headingId(block.key);
  const onDark = block.background === 'accent';

  return (
    <Section anchor={block.anchor} labelledBy={id} tone={block.background}>
      <div className="mx-auto max-w-3xl text-center">
        <h2
          id={id}
          className={cx(
            'text-balance font-heading font-semibold text-3xl tracking-tight sm:text-4xl',
            onDark ? 'text-white' : 'text-heading',
          )}
        >
          {block.heading}
        </h2>
        {block.text && (
          <p className={cx('mt-4 text-pretty text-lg', onDark ? 'text-band' : 'text-muted')}>
            {block.text}
          </p>
        )}
        <ButtonGroup
          ctas={block.buttons}
          onDark={onDark}
          align="center"
          Link={Link}
          className="mt-10"
        />
      </div>
    </Section>
  );
}
