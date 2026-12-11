import type { FeatureGridBlock } from '@marketing-blocks/content';
import { ArrowRight } from 'lucide-react';
import { type BlockProps, resolveComponents } from '../../components.js';
import { cx } from '../../lib/cx.js';
import { Section } from '../../ui/Section.js';
import { headingId, SectionHeader } from '../../ui/SectionHeader.js';
import { featureIcons } from './icons.js';

const columnClasses: Record<FeatureGridBlock['columns'], string> = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
};

/** A grid of features, each with an optional icon and link. */
export function FeatureGrid({ block, components }: BlockProps<FeatureGridBlock>) {
  const { Link } = resolveComponents(components);
  const id = headingId(block.key);

  return (
    <Section anchor={block.anchor} labelledBy={block.heading ? id : undefined}>
      <SectionHeader id={id} heading={block.heading} intro={block.intro} />
      <ul className={cx('grid gap-x-8 gap-y-12', columnClasses[block.columns])}>
        {block.items.map((item) => {
          const Icon = item.icon ? featureIcons[item.icon] : undefined;
          return (
            <li key={item.title} className="flex flex-col">
              {Icon && (
                <span className="mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-band text-accent">
                  <Icon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                </span>
              )}
              <h3 className="font-heading font-semibold text-heading text-lg">{item.title}</h3>
              <p className="mt-2 text-pretty text-muted">{item.text}</p>
              {item.link && (
                <Link
                  href={item.link.href}
                  className="mt-4 inline-flex items-center gap-1.5 self-start rounded font-heading font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-heading focus-visible:outline-offset-2"
                >
                  {item.link.label}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
