'use client';

import { Pause, Play } from 'lucide-react';
import { type ReactNode, useState } from 'react';
import { cx } from '../../lib/cx.js';

export interface LogoMarqueeProps {
  /** The logo list items, rendered on the server. */
  children: ReactNode;
}

/**
 * Scrolls logos sideways in a loop. Motion that runs longer than five
 * seconds needs a way to stop it (WCAG 2.2.2), so a pause button sits under
 * the track. With reduced motion on, the logos sit still in a wrapped row and
 * the button is hidden.
 */
export function LogoMarquee({ children }: LogoMarqueeProps) {
  const [paused, setPaused] = useState(false);

  return (
    <div>
      {/* Fade the edges while the track moves; a still row needs no fade. */}
      <div className="overflow-hidden motion-safe:[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] motion-reduce:overflow-visible">
        <div
          data-testid="marquee-track"
          className={cx(
            'flex w-max animate-marquee hover:[animation-play-state:paused]',
            'motion-reduce:w-auto motion-reduce:animate-none motion-reduce:justify-center',
            paused && '[animation-play-state:paused]',
          )}
        >
          <ul className="flex shrink-0 items-center gap-16 pr-16 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0">
            {children}
          </ul>
          {/* A second copy makes the loop seamless. Screen readers get the first copy only. */}
          <ul
            aria-hidden="true"
            className="flex shrink-0 items-center gap-16 pr-16 motion-reduce:hidden"
          >
            {children}
          </ul>
        </div>
      </div>
      <div className="mt-6 flex justify-end motion-reduce:hidden">
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-muted px-4 font-heading font-semibold text-heading text-sm hover:bg-band focus-visible:outline-2 focus-visible:outline-heading focus-visible:outline-offset-2"
        >
          {paused ? (
            <Play aria-hidden="true" className="size-4" />
          ) : (
            <Pause aria-hidden="true" className="size-4" />
          )}
          {paused ? 'Play animation' : 'Pause animation'}
        </button>
      </div>
    </div>
  );
}
