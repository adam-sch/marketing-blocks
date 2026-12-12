'use client';

import { useIsPresentationTool } from 'next-sanity/hooks';
import { VisualEditing } from 'next-sanity/visual-editing';
import { DraftModeBanner } from './draft-mode-banner';

/**
 * Click-to-edit overlays for the Sanity Presentation tool, and the draft
 * banner outside it (Presentation has its own controls).
 */
export default function SanityDraftTools() {
  const inPresentation = useIsPresentationTool();
  return (
    <>
      {inPresentation === false && <DraftModeBanner />}
      <VisualEditing />
    </>
  );
}
