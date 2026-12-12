import type {
  Block,
  Image,
  InlineNode,
  Link,
  ListNode,
  Media,
  MemoryContent,
  NavItem,
  Page,
  ResourceListBlock,
  RichText,
  RichTextNode,
  Seo,
  TaxonomyTerm,
} from '@marketing-blocks/content';

/*
 * Converts normalized content (the Acme Cloud sample content) into a seed
 * plan for WordPress: the reverse of the WordPress adapter's mappers.
 * seed.php applies the plan with WP-CLI.
 *
 * Attachments don't exist until seed.php uploads them, so the plan refers to
 * them with placeholders: `@@id:<src>@@` and `@@url:<src>@@`, where `<src>`
 * is the asset's normalized URL, such as `/fixtures/hero-dashboard.svg`.
 */

export interface PlanAttachment {
  /** The normalized URL the placeholders use. */
  src: string;
  /** File name under packages/content/assets. */
  file: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface PlanMenuItem {
  label: string;
  url: string;
  description?: string;
  children?: PlanMenuItem[];
}

export interface PlanPage {
  slug: string;
  /** Parent page path for nested pages, such as `solutions` for `solutions/security`. */
  parent?: string;
  title: string;
  isHome: boolean;
  content: string;
  seo: Record<string, string | number | boolean>;
}

export interface SeedPlan {
  options: Record<string, string | number>;
  attachments: PlanAttachment[];
  terms: Record<'acme_resource_type' | 'acme_topic', { slug: string; name: string }[]>;
  resources: {
    slug: string;
    title: string;
    excerpt: string;
    date: string;
    type: string;
    topics: string[];
    url: string;
    gated: boolean;
    image?: string;
  }[];
  redirects: { source: string; destination: string; permanent: boolean }[];
  pages: PlanPage[];
  menus: Record<'acme-primary' | 'acme-cta' | 'acme-footer', PlanMenuItem[]>;
}

export const idPlaceholder = (src: string) => `@@id:${src}@@`;
export const urlPlaceholder = (src: string) => `@@url:${src}@@`;

/** Serializes block attributes the way WordPress does, so the markup round-trips through the editor unchanged. */
export function serializeAttributes(attributes: Record<string, unknown>): string {
  return JSON.stringify(attributes)
    .replaceAll('--', '\\u002d\\u002d')
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll('\\"', '\\u0022');
}

function comment(name: string, attributes: Record<string, unknown> = {}, inner?: string): string {
  const shortName = name.startsWith('core/') ? name.slice(5) : name;
  const attrs = Object.keys(attributes).length > 0 ? ` ${serializeAttributes(attributes)}` : '';
  if (inner === undefined) return `<!-- wp:${shortName}${attrs} /-->`;
  return `<!-- wp:${shortName}${attrs} -->\n${inner}\n<!-- /wp:${shortName} -->`;
}

/** Escapes text for HTML content and attribute values. */
export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const markTags = { bold: 'strong', italic: 'em', code: 'code', strikethrough: 's' } as const;

export function inlineToHtml(nodes: InlineNode[]): string {
  return nodes
    .map((node) => {
      if (node.type === 'lineBreak') return '<br>';
      if (node.type === 'link')
        return `<a href="${escapeHtml(node.href)}">${inlineToHtml(node.children)}</a>`;
      const marks = node.marks ?? [];
      const open = marks.map((mark) => `<${markTags[mark]}>`).join('');
      const close = marks
        .toReversed()
        .map((mark) => `</${markTags[mark]}>`)
        .join('');
      return `${open}${escapeHtml(node.text)}${close}`;
    })
    .join('');
}

type Defined<T> = { [K in keyof T]: Exclude<T[K], undefined> };

/** Drops undefined values: block comments only store attributes that are set. */
function clean<T extends Record<string, unknown>>(value: T): Defined<T> {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as Defined<T>;
}

class Converter {
  readonly attachments = new Map<string, PlanAttachment>();

  /** Registers an asset and returns its normalized URL, which the placeholders use. */
  private asset(src: string, alt = '', size?: { width: number; height: number }): string {
    if (!this.attachments.has(src)) {
      const file = src.replace(/^\/fixtures\//, '');
      this.attachments.set(src, { src, file, alt, ...size });
    }
    return src;
  }

  image(image: Image): Record<string, unknown> {
    const src = this.asset(image.src, image.alt, image);
    return clean({
      id: idPlaceholder(src),
      src: urlPlaceholder(src),
      alt: image.alt,
      width: image.width,
      height: image.height,
      blurDataUrl: image.blurDataUrl,
    });
  }

  media(media: Media): Record<string, unknown> {
    switch (media.kind) {
      case 'image':
        return { kind: 'image', ...this.image(media) };
      case 'video':
        return clean({
          kind: 'video',
          src: urlPlaceholder(this.asset(media.src)),
          title: media.title,
          width: media.width,
          height: media.height,
          poster: media.poster ? this.image(media.poster) : undefined,
          captions: media.captions?.map((track) => ({
            ...track,
            src: urlPlaceholder(this.asset(track.src)),
          })),
        });
      case 'lottie':
        return {
          kind: 'lottie',
          src: urlPlaceholder(this.asset(media.src)),
          label: media.label,
          loop: media.loop,
          autoplay: media.autoplay,
          poster: this.image(media.poster),
        };
    }
  }

  list(list: ListNode): string {
    const items = list.items
      .map((item) => {
        const sublist = item.sublist ? this.list(item.sublist) : '';
        return comment('core/list-item', {}, `<li>${inlineToHtml(item.children)}${sublist}</li>`);
      })
      .join('\n');
    const tag = list.ordered ? 'ol' : 'ul';
    return comment(
      'core/list',
      list.ordered ? { ordered: true } : {},
      `<${tag} class="wp-block-list">${items}</${tag}>`,
    );
  }

  richTextNode(node: RichTextNode): string {
    switch (node.type) {
      case 'paragraph':
        return comment('core/paragraph', {}, `<p>${inlineToHtml(node.children)}</p>`);
      case 'heading':
        return comment(
          'core/heading',
          node.level === 2 ? {} : { level: node.level },
          `<h${node.level} class="wp-block-heading">${inlineToHtml(node.children)}</h${node.level}>`,
        );
      case 'list':
        return this.list(node);
      case 'quote': {
        const paragraphs = node.children.map((child) => this.richTextNode(child)).join('\n');
        const cite = node.citation ? `<cite>${escapeHtml(node.citation)}</cite>` : '';
        return comment(
          'core/quote',
          {},
          `<blockquote class="wp-block-quote">${paragraphs}${cite}</blockquote>`,
        );
      }
      case 'image': {
        const src = this.asset(node.image.src, node.image.alt, node.image);
        const caption = node.caption
          ? `<figcaption class="wp-element-caption">${escapeHtml(node.caption)}</figcaption>`
          : '';
        return comment(
          'core/image',
          { id: idPlaceholder(src), sizeSlug: 'full', linkDestination: 'none' },
          `<figure class="wp-block-image size-full"><img src="${urlPlaceholder(src)}" alt="${escapeHtml(node.image.alt)}" class="wp-image-${idPlaceholder(src)}"/>${caption}</figure>`,
        );
      }
      case 'buttons': {
        const buttons = node.buttons
          .map((button) =>
            comment(
              'core/button',
              {},
              `<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="${escapeHtml(button.href)}">${escapeHtml(button.label)}</a></div>`,
            ),
          )
          .join('\n');
        return comment('core/buttons', {}, `<div class="wp-block-buttons">${buttons}</div>`);
      }
    }
  }

  richText(content: RichText): string {
    return content.map((node) => this.richTextNode(node)).join('\n\n');
  }

  block(block: Block): string {
    const anchor = block.anchor;
    switch (block.type) {
      case 'hero':
        return comment(
          'acme/hero',
          clean({
            eyebrow: block.eyebrow,
            heading: block.heading,
            subheading: block.subheading,
            primaryCta: block.primaryCta,
            secondaryCta: block.secondaryCta,
            media: block.media ? this.media(block.media) : undefined,
            variant: block.variant,
            anchor,
          }),
        );
      case 'logoWall':
        return comment(
          'acme/logo-wall',
          clean({
            heading: block.heading,
            logos: block.logos.map((logo) => this.image(logo)),
            marquee: block.marquee,
            anchor,
          }),
        );
      case 'featureGrid':
        return comment(
          'acme/feature-grid',
          clean({
            heading: block.heading,
            intro: block.intro,
            columns: block.columns,
            items: block.items.map((item) => clean({ ...item })),
            anchor,
          }),
        );
      case 'stats':
        return comment('acme/stats', clean({ heading: block.heading, items: block.items, anchor }));
      case 'quote':
        return comment(
          'acme/quote',
          clean({
            quote: block.quote,
            name: block.name,
            role: block.role,
            company: block.company,
            avatar: block.avatar ? this.image(block.avatar) : undefined,
            anchor,
          }),
        );
      case 'pricing':
        return comment(
          'acme/pricing',
          clean({
            heading: block.heading,
            intro: block.intro,
            currency: block.currency,
            defaultPeriod: block.defaultPeriod,
            annualNote: block.annualNote,
            tiers: block.tiers.map((tier) => clean({ ...tier })),
            anchor,
          }),
        );
      case 'resourceList':
        return comment(
          'acme/resource-list',
          clean({
            heading: block.heading,
            intro: block.intro,
            filterTypes: block.filters.types.map((term) => term.slug),
            filterTopics: block.filters.topics.map((term) => term.slug),
            showSearch: block.showSearch,
            pageSize: block.pageSize,
            anchor,
          }),
        );
      case 'cta':
        return comment(
          'acme/cta',
          clean({
            heading: block.heading,
            text: block.text,
            buttons: block.buttons,
            background: block.background,
            anchor,
          }),
        );
      case 'faq': {
        const items = block.items
          .map((item) =>
            comment('acme/faq-item', { question: item.question }, this.richText(item.answer)),
          )
          .join('\n\n');
        return comment('acme/faq', clean({ heading: block.heading, anchor }), items);
      }
      case 'richText':
        return comment('acme/rich-text', clean({ anchor }), this.richText(block.content));
      case 'media':
        return comment(
          'acme/media',
          clean({ media: this.media(block.media), caption: block.caption, anchor }),
        );
      case 'formEmbed':
        return comment(
          'acme/form-embed',
          clean({
            heading: block.heading,
            intro: block.intro,
            provider: block.provider,
            formId: block.formId,
            anchor,
          }),
        );
    }
  }

  seo(seo: Seo): Record<string, string | number | boolean> {
    return clean({
      acme_seo_title: seo.title,
      acme_seo_description: seo.description,
      acme_seo_canonical: seo.canonicalUrl,
      acme_seo_noindex: seo.noIndex,
      acme_seo_og_image: seo.ogImage
        ? idPlaceholder(this.asset(seo.ogImage.src, seo.ogImage.alt, seo.ogImage))
        : undefined,
    });
  }

  page(page: Page, homeSlug: string): PlanPage {
    const isHome = page.slug === '';
    const slug = isHome ? homeSlug : page.slug;
    const parent = slug.includes('/') ? slug.slice(0, slug.lastIndexOf('/')) : undefined;
    return clean({
      slug,
      parent,
      title: page.title,
      isHome,
      content: page.blocks.map((block) => this.block(block)).join('\n\n'),
      seo: this.seo(page.seo),
    });
  }
}

const menuItem = (
  link: Link & { description?: string; children?: NavItem['children'] },
): PlanMenuItem =>
  clean({
    label: link.label,
    url: link.href,
    description: link.description,
    children: link.children?.map(menuItem),
  });

const terms = (list: TaxonomyTerm[]) => [
  ...new Map(list.map((term) => [term.slug, { slug: term.slug, name: term.label }])).values(),
];

/** Builds the seed plan for `content`. The home page (slug `''`) gets the WordPress slug `homeSlug`. */
export function toSeedPlan(content: MemoryContent, { homeSlug = 'home' } = {}): SeedPlan {
  const converter = new Converter();
  const { siteSettings } = content;
  const pages = content.pages.map((page) => converter.page(page, homeSlug));
  const resources = content.resources.map((resource) => ({
    slug: resource.slug,
    title: resource.title,
    excerpt: resource.summary,
    date: resource.publishedAt,
    type: resource.type.slug,
    topics: resource.topics.map((topic) => topic.slug),
    url: resource.href,
    gated: resource.gated,
    image: resource.image ? (converter.image(resource.image).id as string) : undefined,
  }));
  const defaultOg = siteSettings.defaultSeo.ogImage;
  const resourceLists = content.pages.flatMap((page) =>
    page.blocks.filter((block): block is ResourceListBlock => block.type === 'resourceList'),
  );
  return {
    options: clean({
      blogname: siteSettings.siteName,
      acme_frontend_url: siteSettings.siteUrl,
      acme_default_seo_title: siteSettings.defaultSeo.title,
      acme_default_seo_description: siteSettings.defaultSeo.description,
      acme_default_og_image: defaultOg ? (converter.image(defaultOg).id as string) : undefined,
      acme_footer_legal: siteSettings.footer.legal,
    }) as Record<string, string | number>,
    attachments: [...converter.attachments.values()],
    terms: {
      acme_resource_type: terms([
        ...content.resources.map((resource) => resource.type),
        ...resourceLists.flatMap((block) => block.filters.types),
      ]),
      acme_topic: terms([
        ...content.resources.flatMap((resource) => resource.topics),
        ...resourceLists.flatMap((block) => block.filters.topics),
      ]),
    },
    resources: resources.map((resource) => clean(resource)),
    redirects: content.redirects.map((redirect) => ({ ...redirect })),
    pages,
    menus: {
      'acme-primary': siteSettings.navigation.primary.map(menuItem),
      'acme-cta': siteSettings.navigation.cta ? [menuItem(siteSettings.navigation.cta)] : [],
      'acme-footer': siteSettings.footer.columns.map((column) => ({
        label: column.heading,
        url: '#',
        children: column.links.map(menuItem),
      })),
    },
  };
}
