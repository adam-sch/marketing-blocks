import { ctaBlock } from './cta.js';
import { faqBlock } from './faq.js';
import { featureGridBlock } from './feature-grid.js';
import { formEmbedBlock } from './form-embed.js';
import { heroBlock } from './hero.js';
import { logoWallBlock } from './logo-wall.js';
import { mediaBlock } from './media.js';
import { pricingBlock } from './pricing.js';
import { quoteBlock } from './quote.js';
import { resourceListBlock } from './resource-list.js';
import { richTextBlock } from './rich-text.js';
import { statsBlock } from './stats.js';

export { type BlockSchemaName, blockSchemaName } from './define-block.js';

/** One object type per normalized block, in the order editors see them in the insert menu. */
export const blockSchemaTypes = [
  heroBlock,
  logoWallBlock,
  featureGridBlock,
  statsBlock,
  quoteBlock,
  pricingBlock,
  resourceListBlock,
  ctaBlock,
  faqBlock,
  richTextBlock,
  mediaBlock,
  formEmbedBlock,
];
