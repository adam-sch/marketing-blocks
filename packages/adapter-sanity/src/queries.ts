import { defineQuery } from 'groq';

/*
 * GROQ for the Sanity adapter. Each shared shape is a projection fragment, and
 * every block has its own fragment, so adding a block means adding one
 * fragment here and one mapper. TypeGen reads the `defineQuery` calls and
 * generates a result type for each query in `sanity.types.ts`.
 *
 * Projections stay close to the stored shape. Turning that into the
 * normalized model (resolving links, cropping images, rebuilding rich text)
 * happens in the mappers, where it can be unit tested.
 */

const image = /* groq */ `
  "url": asset->url,
  "dimensions": asset->metadata.dimensions{ width, height },
  "lqip": asset->metadata.lqip,
  crop,
  alt,
  decorative
`;

const link = /* groq */ `
  label,
  href,
  "page": page->{ _id, "slug": slug.current }
`;

const file = /* groq */ `"src": file.asset->url`;

const media = /* groq */ `
  kind,
  image{ ${image} },
  video{
    ${file},
    title,
    width,
    height,
    poster{ ${image} },
    captions[]{ ${file}, srcLang, label }
  },
  lottie{
    ${file},
    label,
    loop,
    autoplay,
    poster{ ${image} }
  }
`;

const seo = /* groq */ `
  title,
  description,
  canonicalUrl,
  noIndex,
  ogImage{ ${image} }
`;

const portableText = /* groq */ `
  ...,
  _type == "block" => {
    markDefs[]{ _key, _type, href }
  },
  _type == "richTextQuote" => {
    body[]{ ..., markDefs[]{ _key, _type, href } }
  },
  _type == "richTextImage" => {
    image{ ${image} }
  },
  _type == "richTextButtons" => {
    buttons[]{ ${link} }
  }
`;

const term = /* groq */ `label, "slug": slug.current`;

const blocks = /* groq */ `
  _key,
  _type,
  anchor,
  _type == "heroBlock" => {
    eyebrow,
    heading,
    subheading,
    primaryCta{ ${link} },
    secondaryCta{ ${link} },
    media{ ${media} },
    variant
  },
  _type == "logoWallBlock" => {
    heading,
    logos[]{ ${image} },
    marquee
  },
  _type == "featureGridBlock" => {
    heading,
    intro,
    columns,
    items[]{ icon, title, text, link{ ${link} } }
  },
  _type == "statsBlock" => {
    heading,
    items[]{ value, label, footnote }
  },
  _type == "quoteBlock" => {
    quote,
    name,
    role,
    company,
    avatar{ ${image} }
  },
  _type == "pricingBlock" => {
    heading,
    intro,
    currency,
    defaultPeriod,
    annualNote,
    tiers[]{
      name,
      description,
      price{ kind, monthly, annual, label },
      unit,
      features,
      cta{ ${link} },
      highlighted,
      badge
    }
  },
  _type == "resourceListBlock" => {
    heading,
    intro,
    "typeFilters": typeFilters[]->{ ${term} },
    "topicFilters": topicFilters[]->{ ${term} },
    showSearch,
    pageSize
  },
  _type == "ctaBlock" => {
    heading,
    text,
    buttons[]{ ${link} },
    background
  },
  _type == "faqBlock" => {
    heading,
    items[]{ question, answer[]{ ${portableText} } }
  },
  _type == "richTextBlock" => {
    content[]{ ${portableText} }
  },
  _type == "mediaBlock" => {
    media{ ${media} },
    caption
  },
  _type == "formEmbedBlock" => {
    heading,
    intro,
    provider,
    formId
  }
`;

const homePageId = /* groq */ `*[_type == "siteSettings"][0].homePage._ref`;

/**
 * A page by slug. The empty slug is the home page picked in Site settings;
 * the home page's own slug doesn't resolve, so it has one URL.
 */
export const pageQuery = defineQuery(`{
  "homePageId": ${homePageId},
  "page": *[
    _type == "page" &&
    select(
      $slug == "" => _id == ${homePageId},
      slug.current == $slug && _id != ${homePageId}
    )
  ][0]{
    _id,
    title,
    "slug": slug.current,
    seo{ ${seo} },
    blocks[]{ ${blocks} }
  }
}`);

export const pageSlugsQuery = defineQuery(`{
  "homePageId": ${homePageId},
  "pages": *[_type == "page" && defined(slug.current)] | order(slug.current asc){
    _id,
    "slug": slug.current
  }
}`);

const resourceFilter = /* groq */ `
  _type == "resource" &&
  ($type == null || type->slug.current == $type) &&
  ($topic == null || $topic in topics[]->slug.current) &&
  ($search == null || [title, summary] match $search)
`;

/** One page of resources, newest first, and the total across all pages. */
export const resourcesQuery = defineQuery(`{
  "items": *[${resourceFilter}] | order(publishedAt desc, title asc) [$start...$end]{
    _id,
    "slug": slug.current,
    title,
    summary,
    "type": type->{ ${term} },
    "topics": topics[]->{ ${term} },
    publishedAt,
    href,
    image{ ${image} },
    gated
  },
  "total": count(*[${resourceFilter}])
}`);

export const siteSettingsQuery = defineQuery(`{
  "settings": *[_type == "siteSettings"][0]{
    siteName,
    siteUrl,
    "homePageId": homePage._ref,
    defaultSeo{ ${seo} }
  },
  "navigation": *[_type == "navigation"][0]{
    primary[]{
      ${link},
      children[]{ ${link}, description }
    },
    cta{ ${link} },
    footerColumns[]{ heading, links[]{ ${link} } },
    legal
  }
}`);

export const redirectsQuery = defineQuery(`
  *[_type == "redirect" && defined(source) && defined(destination)] | order(source asc){
    source,
    destination,
    permanent
  }
`);
