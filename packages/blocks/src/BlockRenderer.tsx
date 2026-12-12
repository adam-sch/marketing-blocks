import type {
  Block,
  ResourceResults,
  ResourceResultsByBlock,
  SearchParams,
} from '@marketing-blocks/content';
import { Fragment, type ReactNode } from 'react';
import { Cta } from './blocks/cta/Cta.js';
import { Faq } from './blocks/faq/Faq.js';
import { FeatureGrid } from './blocks/feature-grid/FeatureGrid.js';
import { FormEmbed } from './blocks/form-embed/FormEmbed.js';
import { Hero } from './blocks/hero/Hero.js';
import { LogoWall } from './blocks/logo-wall/LogoWall.js';
import { MediaBlock } from './blocks/media/MediaBlock.js';
import { Pricing } from './blocks/pricing/Pricing.js';
import { Quote } from './blocks/quote/Quote.js';
import { ResourceList } from './blocks/resource-list/ResourceList.js';
import { RichText } from './blocks/rich-text/RichText.js';
import { Stats } from './blocks/stats/Stats.js';
import type { BlockComponents } from './components.js';

export interface BlockRendererProps {
  blocks: Block[];
  /** Path of the current page, for resource list filter and pagination links. */
  pathname: string;
  /** The request's search params. Resource lists read their filter state from them. */
  searchParams?: SearchParams;
  /** Resource list results by block key, from `loadResourceLists`. */
  resources?: ResourceResultsByBlock;
  components?: Partial<BlockComponents>;
  /**
   * Position of the first block on the page, when a page renders its blocks
   * in several groups. Only a hero at position 0 is treated as the LCP image.
   */
  firstIndex?: number;
}

const noResults: ResourceResults = { items: [], total: 0 };

function renderBlock(block: Block, index: number, props: BlockRendererProps): ReactNode {
  const { components } = props;
  switch (block.type) {
    case 'hero':
      // Only a hero at the top of the page is the LCP candidate.
      return <Hero block={block} components={components} priority={index === 0} />;
    case 'logoWall':
      return <LogoWall block={block} components={components} />;
    case 'featureGrid':
      return <FeatureGrid block={block} components={components} />;
    case 'stats':
      return <Stats block={block} components={components} />;
    case 'quote':
      return <Quote block={block} components={components} />;
    case 'pricing':
      return <Pricing block={block} components={components} />;
    case 'resourceList': {
      const results = props.resources?.[block.key];
      if (!results) {
        console.warn(
          `No results for resource list "${block.key}". Load them with loadResourceLists().`,
        );
      }
      return (
        <ResourceList
          block={block}
          components={components}
          searchParams={props.searchParams ?? {}}
          results={results ?? noResults}
          pathname={props.pathname}
        />
      );
    }
    case 'cta':
      return <Cta block={block} components={components} />;
    case 'faq':
      return <Faq block={block} components={components} />;
    case 'richText':
      return <RichText block={block} components={components} />;
    case 'media':
      return <MediaBlock block={block} components={components} />;
    case 'formEmbed':
      return <FormEmbed block={block} components={components} />;
    default: {
      // Fails to compile when a block type is added to the content model without a component.
      const unhandled: never = block;
      throw new Error(`No component for block type "${(unhandled as Block).type}"`);
    }
  }
}

/** Renders a page's blocks in order, picking the component for each block type. */
export function BlockRenderer(props: BlockRendererProps) {
  const firstIndex = props.firstIndex ?? 0;
  return props.blocks.map((block, index) => (
    <Fragment key={block.key}>{renderBlock(block, firstIndex + index, props)}</Fragment>
  ));
}
