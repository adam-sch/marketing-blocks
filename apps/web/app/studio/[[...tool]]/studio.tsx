'use client';

import { createStudioConfig } from '@marketing-blocks/sanity-studio';
import { NextStudio } from 'next-sanity/studio';

const config = createStudioConfig({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  basePath: '/studio',
});

export function Studio() {
  return <NextStudio config={config} />;
}
