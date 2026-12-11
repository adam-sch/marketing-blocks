import type {
  Block,
  Image,
  InlineNode,
  Link,
  ListNode,
  Media,
  MemoryContent,
  Page,
  RichText,
  RichTextNode,
  Seo,
  TaxonomyTerm,
} from '@marketing-blocks/content';
import { blockSchemaName } from '../schema-types/blocks/index.js';
import { singletons } from '../schema-types/index.js';

/*
 * Converts normalized content (the Acme Cloud sample content) into Sanity
 * documents: the reverse of the adapter's mappers. The seed script uploads
 * the result to a dataset, and the round-trip test runs the adapter over it
 * to check that Sanity serves exactly the pages it was given.
 */

export interface SeedDocument {
  _id: string;
  _type: string;
  [field: string]: unknown;
}

/** Maps a normalized asset URL, such as `/fixtures/logo.svg`, to a Sanity asset document id. */
export interface AssetResolver {
  image(image: Image): string;
  file(src: string): string;
}

type Value = Record<string, unknown>;

const ref = (id: string): Value => ({ _type: 'reference', _ref: id });
const keyed = <T extends Value>(items: T[], prefix: string): (T & { _key: string })[] =>
  items.map((item, index) => ({ _key: `${prefix}${index}`, ...item }));

/** Removes `undefined` values, which Sanity documents don't store. */
function clean<T extends Value>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;
}

export const pageId = (page: Pick<Page, 'id'>) => page.id;
export const termId = (kind: 'resourceType' | 'topic', term: TaxonomyTerm) =>
  `${kind}.${term.slug}`;

class Converter {
  /** Normalized page path (`/pricing`) to page id, so links to pages become references. */
  private readonly pagePaths: Map<string, string>;

  constructor(
    private readonly content: MemoryContent,
    private readonly assets: AssetResolver,
    private readonly homeSlug: string,
  ) {
    this.pagePaths = new Map(
      content.pages.map((page) => [page.slug === '' ? '/' : `/${page.slug}`, page.id]),
    );
  }

  image(image: Image | undefined, type = 'accessibleImage'): Value | undefined {
    if (!image) return undefined;
    return clean({
      _type: type,
      asset: ref(this.assets.image(image)),
      ...(image.alt === '' ? { decorative: true } : { alt: image.alt, decorative: false }),
    });
  }

  file(src: string): Value {
    return { _type: 'file', asset: ref(this.assets.file(src)) };
  }

  /** A link to a page on the site becomes a reference; anything else stays a URL. */
  link(link: Link | undefined): Value | undefined {
    if (!link) return undefined;
    const page = this.pagePaths.get(link.href);
    return page
      ? { _type: 'link', label: link.label, page: ref(page) }
      : { _type: 'link', label: link.label, href: link.href };
  }

  links(links: Link[], prefix: string): Value[] {
    return keyed(
      links.map((link) => this.link(link) as Value),
      prefix,
    );
  }

  media(media: Media | undefined): Value | undefined {
    if (!media) return undefined;
    switch (media.kind) {
      case 'image': {
        const { kind, ...image } = media;
        return { _type: 'media', kind, image: this.image(image) };
      }
      case 'video':
        return {
          _type: 'media',
          kind: media.kind,
          video: clean({
            file: this.file(media.src),
            title: media.title,
            width: media.width,
            height: media.height,
            poster: this.image(media.poster),
            captions: media.captions
              ? keyed(
                  media.captions.map((track) => ({
                    _type: 'captionTrack',
                    file: this.file(track.src),
                    srcLang: track.srcLang,
                    label: track.label,
                  })),
                  'caption',
                )
              : undefined,
          }),
        };
      case 'lottie':
        return {
          _type: 'media',
          kind: media.kind,
          lottie: clean({
            file: this.file(media.src),
            label: media.label || undefined,
            loop: media.loop,
            autoplay: media.autoplay,
            poster: this.image(media.poster),
          }),
        };
    }
  }

  seo(seo: Seo): Value {
    return clean({
      _type: 'seo',
      title: seo.title,
      description: seo.description,
      canonicalUrl: seo.canonicalUrl,
      noIndex: seo.noIndex,
      ogImage: this.image(seo.ogImage),
    });
  }

  richText(content: RichText, prefix: string): Value[] {
    return new PortableTextWriter(this, prefix).write(content);
  }

  block(block: Block): Value {
    const base = clean({
      _key: block.key,
      _type: blockSchemaName(block.type),
      anchor: block.anchor,
    });
    switch (block.type) {
      case 'hero':
        return clean({
          ...base,
          eyebrow: block.eyebrow,
          heading: block.heading,
          subheading: block.subheading,
          primaryCta: this.link(block.primaryCta),
          secondaryCta: this.link(block.secondaryCta),
          media: this.media(block.media),
          variant: block.variant,
        });
      case 'logoWall':
        return clean({
          ...base,
          heading: block.heading,
          logos: keyed(
            block.logos.map((logo) => this.image(logo) as Value),
            'logo',
          ),
          marquee: block.marquee,
        });
      case 'featureGrid':
        return clean({
          ...base,
          heading: block.heading,
          intro: block.intro,
          columns: block.columns,
          items: keyed(
            block.items.map((item) =>
              clean({
                _type: 'featureItem',
                icon: item.icon,
                title: item.title,
                text: item.text,
                link: this.link(item.link),
              }),
            ),
            'item',
          ),
        });
      case 'stats':
        return clean({
          ...base,
          heading: block.heading,
          items: keyed(
            block.items.map((item) => clean({ _type: 'statItem', ...item })),
            'stat',
          ),
        });
      case 'quote':
        return clean({
          ...base,
          quote: block.quote,
          name: block.name,
          role: block.role,
          company: block.company,
          avatar: this.image(block.avatar),
        });
      case 'pricing':
        return clean({
          ...base,
          heading: block.heading,
          intro: block.intro,
          currency: block.currency,
          defaultPeriod: block.defaultPeriod,
          annualNote: block.annualNote,
          tiers: keyed(
            block.tiers.map((tier) =>
              clean({
                _type: 'pricingTier',
                name: tier.name,
                description: tier.description,
                price: { ...tier.price },
                unit: tier.unit,
                features: tier.features,
                cta: this.link(tier.cta),
                highlighted: tier.highlighted,
                badge: tier.badge,
              }),
            ),
            'tier',
          ),
        });
      case 'resourceList':
        return clean({
          ...base,
          heading: block.heading,
          intro: block.intro,
          typeFilters: keyed(
            block.filters.types.map((term) => ref(termId('resourceType', term))),
            'type',
          ),
          topicFilters: keyed(
            block.filters.topics.map((term) => ref(termId('topic', term))),
            'topic',
          ),
          showSearch: block.showSearch,
          pageSize: block.pageSize,
        });
      case 'cta':
        return clean({
          ...base,
          heading: block.heading,
          text: block.text,
          buttons: this.links(block.buttons, 'button'),
          background: block.background,
        });
      case 'faq':
        return clean({
          ...base,
          heading: block.heading,
          items: keyed(
            block.items.map((item, index) => ({
              _type: 'faqItem',
              question: item.question,
              answer: this.richText(item.answer, `${block.key}-${index}-`),
            })),
            'faq',
          ),
        });
      case 'richText':
        return { ...base, content: this.richText(block.content, `${block.key}-`) };
      case 'media':
        return clean({ ...base, media: this.media(block.media), caption: block.caption });
      case 'formEmbed':
        return clean({
          ...base,
          heading: block.heading,
          intro: block.intro,
          provider: block.provider,
          formId: block.formId,
        });
    }
  }

  page(page: Page): SeedDocument {
    return {
      _id: pageId(page),
      _type: 'page',
      title: page.title,
      slug: { _type: 'slug', current: page.slug === '' ? this.homeSlug : page.slug },
      seo: this.seo(page.seo),
      blocks: page.blocks.map((block) => this.block(block)),
    };
  }

  documents(): SeedDocument[] {
    const { pages, resources, siteSettings, redirects } = this.content;
    const home = pages.find((page) => page.slug === '');
    if (!home) throw new Error('The content has no home page (a page with the slug "").');

    const terms = new Map<string, SeedDocument>();
    const addTerm = (kind: 'resourceType' | 'topic', term: TaxonomyTerm) => {
      terms.set(termId(kind, term), {
        _id: termId(kind, term),
        _type: kind,
        label: term.label,
        slug: { _type: 'slug', current: term.slug },
      });
    };
    for (const resource of resources) {
      addTerm('resourceType', resource.type);
      for (const topic of resource.topics) addTerm('topic', topic);
    }
    for (const page of pages) {
      for (const block of page.blocks) {
        if (block.type !== 'resourceList') continue;
        for (const term of block.filters.types) addTerm('resourceType', term);
        for (const term of block.filters.topics) addTerm('topic', term);
      }
    }

    const { navigation, footer } = siteSettings;
    return [
      {
        _id: singletons.siteSettings,
        _type: 'siteSettings',
        siteName: siteSettings.siteName,
        siteUrl: siteSettings.siteUrl,
        homePage: ref(home.id),
        defaultSeo: this.seo(siteSettings.defaultSeo),
      },
      {
        _id: singletons.navigation,
        _type: 'navigation',
        primary: keyed(
          navigation.primary.map((item) =>
            clean({
              ...this.link(item),
              _type: 'navItem',
              children: item.children
                ? keyed(
                    item.children.map((child) =>
                      clean({
                        ...this.link(child),
                        _type: 'navChild',
                        description: child.description,
                      }),
                    ),
                    'child',
                  )
                : undefined,
            }),
          ),
          'nav',
        ),
        ...clean({ cta: this.link(navigation.cta) }),
        footerColumns: keyed(
          footer.columns.map((column) => ({
            _type: 'footerColumn',
            heading: column.heading,
            links: this.links(column.links, 'link'),
          })),
          'column',
        ),
        legal: footer.legal,
      },
      ...pages.map((page) => this.page(page)),
      ...terms.values(),
      ...resources.map((resource) =>
        clean({
          _id: resource.id,
          _type: 'resource',
          title: resource.title,
          slug: { _type: 'slug', current: resource.slug },
          summary: resource.summary,
          type: ref(termId('resourceType', resource.type)),
          topics: keyed(
            resource.topics.map((topic) => ref(termId('topic', topic))),
            'topic',
          ),
          publishedAt: resource.publishedAt,
          href: resource.href,
          image: this.image(resource.image),
          gated: resource.gated,
        }),
      ),
      ...redirects.map((redirect, index) => ({
        _id: `redirect.${index + 1}`,
        _type: 'redirect',
        ...redirect,
      })),
    ];
  }
}

/** Writes the shared rich-text tree as Portable Text, flattening nested lists into levels. */
class PortableTextWriter {
  private count = 0;

  constructor(
    private readonly converter: Converter,
    private readonly prefix: string,
  ) {}

  private key(): string {
    this.count += 1;
    return `${this.prefix}${this.count}`;
  }

  private inline(node: InlineNode, markDefs: Value[]): Value[] {
    switch (node.type) {
      case 'text':
        return [this.span(node.text, node.marks)];
      case 'lineBreak':
        return [this.span('\n')];
      case 'link': {
        const linkKey = this.key();
        markDefs.push({ _key: linkKey, _type: 'link', href: node.href });
        return node.children.map((child) => this.span(child.text, child.marks, [linkKey]));
      }
    }
  }

  private block(children: InlineNode[], extra: Value): Value {
    const markDefs: Value[] = [];
    const spans = children.flatMap((node) => this.inline(node, markDefs));
    return {
      _type: 'block',
      _key: this.key(),
      style: 'normal',
      markDefs,
      children: spans,
      ...extra,
    };
  }

  private span(text: string, marks: string[] = [], extra: string[] = []): Value {
    const decorators: Record<string, string> = {
      bold: 'strong',
      italic: 'em',
      code: 'code',
      strikethrough: 'strike-through',
    };
    return {
      _type: 'span',
      _key: this.key(),
      text,
      marks: [...extra, ...marks.map((mark) => decorators[mark] ?? mark)],
    };
  }

  private list(list: ListNode, level: number): Value[] {
    return list.items.flatMap((item) => [
      this.block(item.children, { listItem: list.ordered ? 'number' : 'bullet', level }),
      ...(item.sublist ? this.list(item.sublist, level + 1) : []),
    ]);
  }

  write(content: RichText): Value[] {
    return content.flatMap((node) => this.node(node));
  }

  private node(node: RichTextNode): Value[] {
    switch (node.type) {
      case 'paragraph':
        return [this.block(node.children, {})];
      case 'heading':
        return [this.block(node.children, { style: `h${node.level}` })];
      case 'list':
        return this.list(node, 1);
      case 'quote':
        return [
          clean({
            _type: 'richTextQuote',
            _key: this.key(),
            body: node.children.map((paragraph) => this.block(paragraph.children, {})),
            citation: node.citation,
          }),
        ];
      case 'image':
        return [
          clean({
            _type: 'richTextImage',
            _key: this.key(),
            image: this.converter.image(node.image),
            caption: node.caption,
          }),
        ];
      case 'buttons':
        return [
          {
            _type: 'richTextButtons',
            _key: this.key(),
            buttons: this.converter.links(node.buttons, `${this.key()}-`),
          },
        ];
    }
  }
}

export interface ToDocumentsOptions {
  assets: AssetResolver;
  /** Slug stored on the home page document. It's never routed: the home page is served at `/`. */
  homeSlug?: string;
}

export function toSanityDocuments(
  content: MemoryContent,
  { assets, homeSlug = 'home' }: ToDocumentsOptions,
): SeedDocument[] {
  return new Converter(content, assets, homeSlug).documents();
}

/** Every asset the content uses, keyed by URL, with the size of each image. */
export function collectAssets(content: MemoryContent): {
  images: Map<string, Image>;
  files: Set<string>;
} {
  const images = new Map<string, Image>();
  const files = new Set<string>();
  toSanityDocuments(content, {
    assets: {
      image: (image) => {
        images.set(image.src, image);
        return 'collecting';
      },
      file: (src) => {
        files.add(src);
        return 'collecting';
      },
    },
  });
  return { images, files };
}
