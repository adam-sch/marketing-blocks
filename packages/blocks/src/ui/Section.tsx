import type { ReactNode } from 'react';
import { cx } from '../lib/cx.js';

export type SectionTone = 'plain' | 'band' | 'accent';

const tones: Record<SectionTone, string> = {
  plain: 'bg-white text-ink',
  band: 'bg-band text-ink',
  accent: 'bg-accent text-white',
};

export interface SectionProps {
  /** Becomes the section's `id`, for in-page links. */
  anchor?: string | undefined;
  /** Id of the heading that names this section. */
  labelledBy?: string | undefined;
  tone?: SectionTone;
  width?: 'default' | 'narrow';
  className?: string;
  children: ReactNode;
}

/** Outer wrapper for every block: background, vertical rhythm, and the content column. */
export function Section({
  anchor,
  labelledBy,
  tone = 'plain',
  width = 'default',
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={anchor}
      aria-labelledby={labelledBy}
      className={cx('scroll-mt-24 py-16 font-body sm:py-24', tones[tone], className)}
    >
      <div className={cx('mx-auto px-6 lg:px-8', width === 'narrow' ? 'max-w-3xl' : 'max-w-7xl')}>
        {children}
      </div>
    </section>
  );
}
