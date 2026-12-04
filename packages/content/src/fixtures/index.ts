import type { MemoryContent } from '../memory-adapter.js';
import { pages } from './pages.js';
import { resources } from './resources.js';
import { redirects, siteSettings } from './site.js';

export * from './assets.js';
export * from './blocks.js';
export * from './pages.js';
export * from './resources.js';
export * from './site.js';

/** All sample Acme Cloud content, ready for `createMemoryAdapter`. */
export const acmeContent: MemoryContent = {
  pages,
  resources,
  siteSettings,
  redirects,
};
