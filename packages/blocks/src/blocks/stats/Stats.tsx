import type { StatsBlock } from '@marketing-blocks/content';
import type { BlockProps } from '../../components.js';
import { cx } from '../../lib/cx.js';
import { Section } from '../../ui/Section.js';
import { headingId, SectionHeader } from '../../ui/SectionHeader.js';

const columnClasses: Record<number, string> = {
  1: '',
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
  5: 'sm:grid-cols-3 lg:grid-cols-5',
  6: 'sm:grid-cols-3 lg:grid-cols-6',
};

/**
 * Key figures as a description list. Each label is the term and each value
 * its description, so screen readers read "Uptime target: 99.95%".
 */
export function Stats({ block }: BlockProps<StatsBlock>) {
  const id = headingId(block.key);

  return (
    <Section anchor={block.anchor} labelledBy={block.heading ? id : undefined} tone="band">
      <SectionHeader id={id} heading={block.heading} />
      <dl className={cx('grid gap-x-8 gap-y-10', columnClasses[block.items.length])}>
        {block.items.map((item) => (
          <div key={item.label} className="flex flex-col border-highlight border-l-4 pl-6">
            <dt className="order-2 mt-2 font-heading font-semibold text-heading">{item.label}</dt>
            <dd className="order-1 font-display font-semibold text-4xl text-accent tracking-tight sm:text-5xl">
              {item.value}
            </dd>
            {item.footnote && <dd className="order-3 mt-1 text-muted text-sm">{item.footnote}</dd>}
          </div>
        ))}
      </dl>
    </Section>
  );
}
