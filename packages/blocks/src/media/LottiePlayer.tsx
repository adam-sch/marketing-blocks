'use client';

import type { LottieMedia } from '@marketing-blocks/content';
import type { AnimationItem, LottiePlayer as LottieApi } from 'lottie-web';
import { Pause, Play } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { cx } from '../lib/cx.js';
import { usePrefersReducedMotion } from '../lib/use-prefers-reduced-motion.js';

type PlayerState = 'poster' | 'playing' | 'paused';

/**
 * lottie-web ships a UMD bundle with ESM-style typings. Depending on the
 * bundler's CommonJS interop, the player is the module's default export or
 * that export's `default`, so check for the method instead of trusting either.
 */
async function loadLottie(): Promise<LottieApi> {
  const module: { default: unknown } = await import('lottie-web/build/player/lottie_light.js');
  const candidate = module.default as LottieApi | { default: LottieApi };
  return 'loadAnimation' in candidate ? candidate : candidate.default;
}

export interface LottiePlayerProps {
  media: LottieMedia;
  /** The poster image, rendered on the server. It stays visible until the animation loads. */
  poster: ReactNode;
  className?: string;
}

/**
 * Plays a Lottie animation with a pause control (WCAG 2.2.2).
 *
 * - Shows the poster first, and only the poster when reduced motion is on.
 * - Loads the player when the animation nears the viewport, using the light
 *   SVG build, which doesn't evaluate expressions.
 */
export function LottiePlayer({ media, poster, className }: LottiePlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<AnimationItem | null>(null);
  const completedRef = useRef(false);
  const reducedMotion = usePrefersReducedMotion();
  const [state, setState] = useState<PlayerState>('poster');

  useEffect(() => {
    const container = containerRef.current;
    if (reducedMotion || !container) return;

    let animation: AnimationItem | undefined;
    let cancelled = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        loadLottie()
          .then((lottie) => {
            if (cancelled) return;
            const loaded = lottie.loadAnimation({
              container,
              renderer: 'svg',
              loop: media.loop,
              autoplay: media.autoplay,
              path: media.src,
            });
            animation = loaded;
            animationRef.current = loaded;
            loaded.addEventListener('DOMLoaded', () => {
              setState(media.autoplay ? 'playing' : 'paused');
            });
            loaded.addEventListener('complete', () => {
              completedRef.current = true;
              setState('paused');
            });
          })
          .catch(() => {
            // Keep showing the poster if the player fails to load.
          });
      },
      { rootMargin: '200px' },
    );
    observer.observe(container);

    return () => {
      cancelled = true;
      observer.disconnect();
      animation?.destroy();
      animationRef.current = null;
    };
  }, [media.src, media.loop, media.autoplay, reducedMotion]);

  const showAnimation = !reducedMotion && state !== 'poster';
  const playing = state === 'playing';

  function toggle() {
    const animation = animationRef.current;
    if (!animation) return;
    if (playing) {
      animation.pause();
      setState('paused');
    } else {
      if (completedRef.current) {
        completedRef.current = false;
        animation.goToAndPlay(0, true);
      } else {
        animation.play();
      }
      setState('playing');
    }
  }

  const label = media.label.trim();
  const frame = (
    <>
      <div className={cx(showAnimation && 'invisible')}>{poster}</div>
      <div ref={containerRef} data-testid="lottie-container" className="absolute inset-0" />
    </>
  );

  return (
    <div className={cx('relative', className)}>
      <div
        className="relative"
        style={{ aspectRatio: `${media.poster.width} / ${media.poster.height}` }}
      >
        {/* Named as one image when the content describes it, hidden from assistive tech otherwise. */}
        {label ? (
          <div role="img" aria-label={label} className="absolute inset-0">
            {frame}
          </div>
        ) : (
          <div aria-hidden="true" className="absolute inset-0">
            {frame}
          </div>
        )}
      </div>
      {showAnimation && (
        <button
          type="button"
          onClick={toggle}
          className="absolute right-3 bottom-3 inline-flex size-11 items-center justify-center rounded-full bg-white/90 text-heading shadow-sm ring-1 ring-rule hover:bg-white focus-visible:outline-2 focus-visible:outline-heading focus-visible:outline-offset-2"
        >
          {playing ? (
            <Pause aria-hidden="true" className="size-5" />
          ) : (
            <Play aria-hidden="true" className="size-5" />
          )}
          <span className="sr-only">{playing ? 'Pause animation' : 'Play animation'}</span>
        </button>
      )}
    </div>
  );
}
