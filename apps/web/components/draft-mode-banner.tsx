'use client';

import { useIsPresentationTool } from 'next-sanity/hooks';

/**
 * Tells an editor they are looking at drafts, with a way out. Hidden inside
 * the Presentation tool, which has its own controls.
 */
export function DraftModeBanner() {
  const inPresentation = useIsPresentationTool();
  if (inPresentation !== false) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-center gap-4 bg-heading px-4 py-3 font-heading text-sm text-white"
    >
      <span>Previewing drafts.</span>
      <a
        href="/api/draft-mode/disable"
        className="underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-white"
      >
        Exit preview
      </a>
    </div>
  );
}
