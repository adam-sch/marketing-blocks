import type { Block, BlockType, FeatureIconName, TierPrice } from '@marketing-blocks/content';
import type { PageQueryResult } from '../sanity.types.js';
import { compact, type Draft, type MapContext, mapArray, opt } from './common.js';
import { mapImage, mapMedia } from './image.js';
import { mapLink } from './link.js';
import { mapPortableText } from './portable-text.js';

type SanityPage = NonNullable<PageQueryResult['page']>;
/** One item of a page's `blocks` array, as `pageQuery` returns it. */
export type SanityBlock = NonNullable<SanityPage['blocks']>[number];
type SanityBlockOf<T extends SanityBlock['_type']> = Extract<SanityBlock, { _type: T }>;
type SanityPrice = NonNullable<
  NonNullable<SanityBlockOf<'pricingBlock'>['tiers']>[number]['price']
>;

/** The normalized block type for a Sanity block type name: `heroBlock` → `hero`. */
export function blockTypeOf(sanityType: string): BlockType {
  return sanityType.replace(/Block$/, '') as BlockType;
}

function mapPrice(price: SanityPrice | null): Draft<TierPrice> | undefined {
  if (!price) return undefined;
  return price.kind === 'custom'
    ? compact({ kind: 'custom' as const, label: opt(price.label) })
    : compact({ kind: 'fixed' as const, monthly: opt(price.monthly), annual: opt(price.annual) });
}

function terms(items: { label: string | null; slug: string | null }[] | null) {
  return mapArray(items, (term) => compact({ slug: opt(term.slug), label: opt(term.label) }));
}

/**
 * Maps one Sanity block to its normalized block. Fields stay as Sanity
 * returned them where the names match; the work is in links, images, media,
 * and rich text. Validation happens afterwards, in `parsePage`.
 */
export function mapBlock(block: SanityBlock, context: MapContext): Draft<Block> {
  const base = { key: block._key, anchor: opt(block.anchor) };
  const link = (value: Parameters<typeof mapLink>[0]) => mapLink(value, context);

  switch (block._type) {
    case 'heroBlock':
      return compact({
        ...base,
        type: 'hero' as const,
        eyebrow: opt(block.eyebrow),
        heading: opt(block.heading),
        subheading: opt(block.subheading),
        primaryCta: link(block.primaryCta),
        secondaryCta: link(block.secondaryCta),
        media: mapMedia(block.media),
        variant: opt(block.variant),
      });
    case 'logoWallBlock':
      return compact({
        ...base,
        type: 'logoWall' as const,
        heading: opt(block.heading),
        logos: mapArray(block.logos, mapImage),
        marquee: block.marquee ?? false,
      });
    case 'featureGridBlock':
      return compact({
        ...base,
        type: 'featureGrid' as const,
        heading: opt(block.heading),
        intro: opt(block.intro),
        columns: opt(block.columns) as 2 | 3 | 4 | undefined,
        items: mapArray(block.items, (item) =>
          compact({
            icon: opt(item.icon) as FeatureIconName | undefined,
            title: opt(item.title),
            text: opt(item.text),
            link: link(item.link),
          }),
        ),
      });
    case 'statsBlock':
      return compact({
        ...base,
        type: 'stats' as const,
        heading: opt(block.heading),
        items: mapArray(block.items, (item) =>
          compact({ value: opt(item.value), label: opt(item.label), footnote: opt(item.footnote) }),
        ),
      });
    case 'quoteBlock':
      return compact({
        ...base,
        type: 'quote' as const,
        quote: opt(block.quote),
        name: opt(block.name),
        role: opt(block.role),
        company: opt(block.company),
        avatar: mapImage(block.avatar),
      });
    case 'pricingBlock':
      return compact({
        ...base,
        type: 'pricing' as const,
        heading: opt(block.heading),
        intro: opt(block.intro),
        currency: opt(block.currency),
        defaultPeriod: opt(block.defaultPeriod) as 'monthly' | 'annual' | undefined,
        annualNote: opt(block.annualNote),
        tiers: mapArray(block.tiers, (tier) =>
          compact({
            name: opt(tier.name),
            description: opt(tier.description),
            price: mapPrice(tier.price),
            unit: opt(tier.unit),
            features: tier.features ?? [],
            cta: link(tier.cta),
            highlighted: tier.highlighted ?? false,
            badge: opt(tier.badge),
          }),
        ),
      });
    case 'resourceListBlock':
      return compact({
        ...base,
        type: 'resourceList' as const,
        heading: opt(block.heading),
        intro: opt(block.intro),
        filters: { types: terms(block.typeFilters), topics: terms(block.topicFilters) },
        showSearch: block.showSearch ?? false,
        pageSize: opt(block.pageSize),
      });
    case 'ctaBlock':
      return compact({
        ...base,
        type: 'cta' as const,
        heading: opt(block.heading),
        text: opt(block.text),
        buttons: mapArray(block.buttons, link),
        background: opt(block.background),
      });
    case 'faqBlock':
      return compact({
        ...base,
        type: 'faq' as const,
        heading: opt(block.heading),
        items: mapArray(block.items, (item) =>
          compact({ question: opt(item.question), answer: mapPortableText(item.answer, context) }),
        ),
      });
    case 'richTextBlock':
      return compact({
        ...base,
        type: 'richText' as const,
        content: mapPortableText(block.content, context),
      });
    case 'mediaBlock':
      return compact({
        ...base,
        type: 'media' as const,
        media: mapMedia(block.media),
        caption: opt(block.caption),
      });
    case 'formEmbedBlock':
      return compact({
        ...base,
        type: 'formEmbed' as const,
        heading: opt(block.heading),
        intro: opt(block.intro),
        provider: opt(block.provider),
        formId: opt(block.formId),
      });
    default: {
      // Fails to compile when the page query returns a block type with no mapper.
      const unhandled: never = block;
      return { ...base, type: blockTypeOf((unhandled as SanityBlock)._type) };
    }
  }
}
