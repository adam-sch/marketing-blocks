'use client';

import dynamic from 'next/dynamic';

/**
 * Loads the Sanity draft tools only when rendered, which is only in draft
 * mode. Imported directly, their code (Visual Editing and its state machines)
 * would ship with every page.
 */
export const LazySanityDraftTools = dynamic(() => import('./sanity-draft-tools'), { ssr: false });
