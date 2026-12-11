import type { Cta, HeroBlock } from '@marketing-blocks/content';
import { type BlockProps, resolveComponents } from '../../components.js';
import { cx } from '../../lib/cx.js';
import { MediaView } from '../../media/MediaView.js';
import { ButtonGroup } from '../../ui/ButtonLink.js';
import { Section } from '../../ui/Section.js';
import { headingId } from '../../ui/SectionHeader.js';

export interface HeroProps extends BlockProps<HeroBlock> {
  /**
   * Treat the hero media as the page's LCP element: load it eagerly at high
   * priority and preload it. On by default; turn it off for a hero that
   * isn't at the top of the page.
   */
  priority?: boolean;
}

/** The page's opening section and its only `h1`. */
export function Hero({ block, components, priority = true }: HeroProps) {
  const { Image, Link } = resolveComponents(components);
  const split = block.variant === 'split' && block.media !== undefined;
  const ctas = [block.primaryCta, block.secondaryCta].filter((cta): cta is Cta => !!cta);
  const id = headingId(block.key);

  return (
    <Section anchor={block.anchor} labelledBy={id} className="sm:py-28">
      <div
        className={cx(
          'grid items-center gap-12',
          split ? 'lg:grid-cols-2 lg:gap-16' : 'mx-auto max-w-3xl text-center',
        )}
      >
        <div>
          <hgroup>
            {block.eyebrow && (
              <p
                className={cx(
                  'mb-4 flex items-center gap-3 font-heading font-semibold text-accent text-sm uppercase tracking-wider',
                  !split && 'justify-center',
                )}
              >
                <span aria-hidden="true" className="h-1 w-8 rounded-full bg-highlight" />
                {block.eyebrow}
              </p>
            )}
            <h1
              id={id}
              className="text-balance font-display font-semibold text-4xl text-heading tracking-tight sm:text-5xl lg:text-6xl"
            >
              {block.heading}
            </h1>
            {block.subheading && (
              <p className="mt-6 text-pretty text-lg text-muted sm:text-xl">{block.subheading}</p>
            )}
          </hgroup>
          <ButtonGroup
            ctas={ctas}
            Link={Link}
            align={split ? 'start' : 'center'}
            className="mt-10"
          />
        </div>
        {block.media && (
          <div className={cx(!split && 'mt-4')}>
            <MediaView
              media={block.media}
              Image={Image}
              priority={priority}
              sizes={split ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 768px) 768px, 100vw'}
              className="rounded-2xl"
            />
          </div>
        )}
      </div>
    </Section>
  );
}
