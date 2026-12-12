import type {
  Block,
  Cta,
  FeatureItem,
  Image,
  Media,
  PricingTier,
  StatItem,
  TaxonomyTerm,
  TierPrice,
} from '@marketing-blocks/content';
import { compact, type Draft, isRecord, opt, parseJson } from './common.js';
import { mapRichText, RICH_TEXT_BLOCKS } from './rich-text.js';
import type { BlockNode } from './tree.js';

/** Resource terms by slug, used to label the resource list block's filters. */
export interface TermLookup {
  types: ReadonlyMap<string, Draft<TaxonomyTerm>>;
  topics: ReadonlyMap<string, Draft<TaxonomyTerm>>;
}

/** The normalized block type for an `acme/*` block name: `acme/logo-wall` → `logoWall`. */
export function blockTypeOf(name: string): string {
  return name
    .replace(/^acme\//, '')
    .replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

type Json = Record<string, unknown>;

const str = (value: unknown) => (typeof value === 'string' ? value : undefined);
/** Optional text: an empty string means the editor left the field blank. */
const text = (value: unknown) =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined;
const num = (value: unknown) => (typeof value === 'number' ? value : undefined);
const bool = (value: unknown) => (typeof value === 'boolean' ? value : undefined);
const record = (value: unknown): Json | undefined => {
  const parsed = parseJson(value);
  return isRecord(parsed) ? parsed : undefined;
};
const array = (value: unknown): unknown[] => {
  const parsed = parseJson(value);
  return Array.isArray(parsed) ? parsed : [];
};
const records = (value: unknown): Json[] => array(value).filter(isRecord);

/** An image attribute, as the editor stores it: `{ id, src, alt, width, height }`. The id is dropped. */
export function mapImageAttribute(value: unknown): Draft<Image> | undefined {
  const image = record(value);
  if (!image) return undefined;
  return compact({
    src: str(image.src),
    alt: str(image.alt) ?? '',
    width: num(image.width),
    height: num(image.height),
    blurDataUrl: str(image.blurDataUrl),
  });
}

export function mapMediaAttribute(value: unknown): Draft<Media> | undefined {
  const media = record(value);
  if (!media) return undefined;
  switch (media.kind) {
    case 'image':
      return { kind: 'image', ...mapImageAttribute(media) };
    case 'video':
      return compact({
        kind: 'video' as const,
        src: str(media.src),
        title: str(media.title),
        width: num(media.width),
        height: num(media.height),
        poster: mapImageAttribute(media.poster),
        captions: Array.isArray(media.captions)
          ? media.captions.filter(isRecord).map((track) =>
              compact({
                src: str(track.src),
                srcLang: str(track.srcLang),
                label: str(track.label),
              }),
            )
          : undefined,
      });
    case 'lottie':
      return compact({
        kind: 'lottie' as const,
        src: str(media.src),
        label: str(media.label) ?? '',
        loop: bool(media.loop),
        autoplay: bool(media.autoplay),
        poster: mapImageAttribute(media.poster),
      });
    default:
      // An unknown kind fails validation instead of disappearing.
      return media as Draft<Media>;
  }
}

export function mapLinkAttribute(value: unknown): Draft<Cta> | undefined {
  const link = record(value);
  if (!link) return undefined;
  const label = text(link.label);
  const href = text(link.href);
  // The editor stores an untouched link field as an empty object.
  return label === undefined && href === undefined ? undefined : compact({ label, href });
}

function mapPrice(value: unknown): Draft<TierPrice> | undefined {
  if (!isRecord(value)) return undefined;
  return value.kind === 'custom'
    ? compact({ kind: 'custom' as const, label: str(value.label) })
    : compact({ kind: 'fixed' as const, monthly: num(value.monthly), annual: num(value.annual) });
}

const featureItem = (item: Json): Draft<FeatureItem> =>
  compact({
    icon: text(item.icon) as FeatureItem['icon'] | undefined,
    title: str(item.title),
    text: str(item.text),
    link: mapLinkAttribute(item.link),
  });

const statItem = (item: Json): Draft<StatItem> =>
  compact({ value: str(item.value), label: str(item.label), footnote: text(item.footnote) });

const pricingTier = (tier: Json): Draft<PricingTier> =>
  compact({
    name: str(tier.name),
    description: text(tier.description),
    price: mapPrice(tier.price),
    unit: text(tier.unit),
    features: array(tier.features).filter((feature) => typeof feature === 'string'),
    cta: mapLinkAttribute(tier.cta),
    highlighted: bool(tier.highlighted) ?? false,
    badge: text(tier.badge),
  });

function filterTerms(
  value: unknown,
  lookup: ReadonlyMap<string, Draft<TaxonomyTerm>>,
): Draft<TaxonomyTerm>[] {
  // A slug with no matching term keeps only its slug, so validation reports it.
  return array(value)
    .filter((slug) => typeof slug === 'string')
    .map((slug) => lookup.get(slug) ?? { slug });
}

/**
 * Maps one top-level `acme/*` block. Attribute names match the normalized
 * fields, so most of the work is parsing JSON attributes and picking only the
 * normalized fields from them. Validation happens afterwards, in `parsePage`.
 */
export function mapAcmeBlock(node: BlockNode, terms: TermLookup): Draft<Block> {
  const a = node.block.attributes ?? {};
  const name = node.block.name ?? '';
  const base = { key: opt(node.block.clientId), anchor: text(a.anchor) };

  switch (name) {
    case 'acme/hero':
      return compact({
        ...base,
        type: 'hero' as const,
        eyebrow: text(a.eyebrow),
        heading: str(a.heading),
        subheading: text(a.subheading),
        primaryCta: mapLinkAttribute(a.primaryCta),
        secondaryCta: mapLinkAttribute(a.secondaryCta),
        media: mapMediaAttribute(a.media),
        variant: str(a.variant) as 'split' | 'centered' | undefined,
      });
    case 'acme/logo-wall':
      return compact({
        ...base,
        type: 'logoWall' as const,
        heading: text(a.heading),
        logos: array(a.logos).flatMap((logo) => mapImageAttribute(logo) ?? []),
        marquee: bool(a.marquee) ?? false,
      });
    case 'acme/feature-grid':
      return compact({
        ...base,
        type: 'featureGrid' as const,
        heading: text(a.heading),
        intro: text(a.intro),
        columns: num(a.columns) as 2 | 3 | 4 | undefined,
        items: records(a.items).map(featureItem),
      });
    case 'acme/stats':
      return compact({
        ...base,
        type: 'stats' as const,
        heading: text(a.heading),
        items: records(a.items).map(statItem),
      });
    case 'acme/quote':
      return compact({
        ...base,
        type: 'quote' as const,
        quote: str(a.quote),
        name: str(a.name),
        role: text(a.role),
        company: text(a.company),
        avatar: mapImageAttribute(a.avatar),
      });
    case 'acme/pricing':
      return compact({
        ...base,
        type: 'pricing' as const,
        heading: text(a.heading),
        intro: text(a.intro),
        currency: str(a.currency),
        defaultPeriod: str(a.defaultPeriod) as 'monthly' | 'annual' | undefined,
        annualNote: text(a.annualNote),
        tiers: records(a.tiers).map(pricingTier),
      });
    case 'acme/resource-list':
      return compact({
        ...base,
        type: 'resourceList' as const,
        heading: text(a.heading),
        intro: text(a.intro),
        filters: {
          types: filterTerms(a.filterTypes, terms.types),
          topics: filterTerms(a.filterTopics, terms.topics),
        },
        showSearch: bool(a.showSearch) ?? true,
        pageSize: num(a.pageSize),
      });
    case 'acme/cta':
      return compact({
        ...base,
        type: 'cta' as const,
        heading: str(a.heading),
        text: text(a.text),
        buttons: array(a.buttons).flatMap((button) => mapLinkAttribute(button) ?? []),
        background: str(a.background) as 'plain' | 'band' | 'accent' | undefined,
      });
    case 'acme/faq':
      return compact({
        ...base,
        type: 'faq' as const,
        heading: text(a.heading),
        items: node.children
          .filter((child) => child.block.name === 'acme/faq-item')
          .map((item) =>
            compact({
              question: str(item.block.attributes?.question),
              answer: mapRichText(item.children),
            }),
          ),
      });
    case 'acme/rich-text':
      return compact({ ...base, type: 'richText' as const, content: mapRichText(node.children) });
    case 'acme/media':
      return compact({
        ...base,
        type: 'media' as const,
        media: mapMediaAttribute(a.media),
        caption: text(a.caption),
      });
    case 'acme/form-embed':
      return compact({
        ...base,
        type: 'formEmbed' as const,
        heading: text(a.heading),
        intro: text(a.intro),
        provider: str(a.provider) as 'hubspot' | 'marketo' | 'custom' | undefined,
        formId: str(a.formId),
      });
    default:
      // Unknown blocks keep their name as the type, so validation reports them.
      return { ...base, type: blockTypeOf(name) } as Draft<Block>;
  }
}

/**
 * Maps a page's top-level blocks. Consecutive core blocks (paragraphs,
 * headings, lists and so on placed directly on the page) are grouped into one
 * rich text block, keyed by the first block's `clientId`.
 */
export function mapBlocks(nodes: readonly BlockNode[], terms: TermLookup): Draft<Block>[] {
  const blocks: Draft<Block>[] = [];
  let run: BlockNode[] = [];
  const flush = () => {
    const content = mapRichText(run);
    if (content.length > 0) {
      blocks.push({ key: opt(run[0]?.block.clientId), type: 'richText', content });
    }
    run = [];
  };
  for (const node of nodes) {
    const name = node.block.name ?? '';
    if (name.startsWith('core/')) {
      if (RICH_TEXT_BLOCKS.has(name)) run.push(node);
      continue;
    }
    flush();
    blocks.push(mapAcmeBlock(node, terms));
  }
  flush();
  return blocks;
}
