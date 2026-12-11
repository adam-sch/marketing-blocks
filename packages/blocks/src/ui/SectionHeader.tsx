import { cx } from '../lib/cx.js';

export interface SectionHeaderProps {
  id: string;
  heading?: string | undefined;
  intro?: string | undefined;
  align?: 'center' | 'start';
}

/** The h2 and intro paragraph at the top of a block. Renders nothing when both are empty. */
export function SectionHeader({ id, heading, intro, align = 'center' }: SectionHeaderProps) {
  if (!heading && !intro) return null;
  return (
    <div className={cx('mb-10 max-w-3xl sm:mb-14', align === 'center' && 'mx-auto text-center')}>
      {heading && (
        <h2
          id={id}
          className="text-balance font-heading font-semibold text-3xl text-heading tracking-tight sm:text-4xl"
        >
          {heading}
        </h2>
      )}
      {intro && <p className="mt-4 text-pretty text-lg text-muted">{intro}</p>}
    </div>
  );
}

/** Id for a block's heading, derived from its key so it is stable across renders. */
export function headingId(blockKey: string): string {
  return `${blockKey}-heading`;
}
