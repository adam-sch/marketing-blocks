/*
 * WPGraphQL queries. Blocks come from WPGraphQL Content Blocks as a flat
 * list (`editorBlocks(flat: true)`); the mappers rebuild the tree from
 * `clientId` and `parentClientId`. Object and array attributes arrive as JSON
 * strings.
 */

const mediaItemFields = /* GraphQL */ `
  fragment AcmeMediaItem on MediaItem {
    sourceUrl
    altText
    mediaDetails {
      width
      height
    }
  }
`;

const seoFields = /* GraphQL */ `
  fragment AcmeSeoFields on AcmeSeo {
    title
    description
    canonicalUrl
    noIndex
    ogImage {
      ...AcmeMediaItem
    }
  }
`;

/** One inline fragment per block type the adapter knows. */
const blockFields = /* GraphQL */ `
  fragment AcmeEditorBlock on EditorBlock {
    __typename
    name
    clientId
    parentClientId
    ... on AcmeHero {
      attributes {
        anchor
        eyebrow
        heading
        subheading
        primaryCta
        secondaryCta
        media
        variant
      }
    }
    ... on AcmeLogoWall {
      attributes {
        anchor
        heading
        logos
        marquee
      }
    }
    ... on AcmeFeatureGrid {
      attributes {
        anchor
        heading
        intro
        columns
        items
      }
    }
    ... on AcmeStats {
      attributes {
        anchor
        heading
        items
      }
    }
    ... on AcmeQuote {
      attributes {
        anchor
        quote
        name
        role
        company
        avatar
      }
    }
    ... on AcmePricing {
      attributes {
        anchor
        heading
        intro
        currency
        defaultPeriod
        annualNote
        tiers
      }
    }
    ... on AcmeResourceList {
      attributes {
        anchor
        heading
        intro
        filterTypes
        filterTopics
        showSearch
        pageSize
      }
    }
    ... on AcmeCta {
      attributes {
        anchor
        heading
        text
        buttons
        background
      }
    }
    ... on AcmeFaq {
      attributes {
        anchor
        heading
      }
    }
    ... on AcmeFaqItem {
      attributes {
        question
      }
    }
    ... on AcmeRichText {
      attributes {
        anchor
      }
    }
    ... on AcmeMedia {
      attributes {
        anchor
        media
        caption
      }
    }
    ... on AcmeFormEmbed {
      attributes {
        anchor
        heading
        intro
        provider
        formId
      }
    }
    ... on CoreParagraph {
      attributes {
        content
      }
    }
    ... on CoreHeading {
      attributes {
        content
        level
      }
    }
    ... on CoreList {
      attributes {
        ordered
      }
    }
    ... on CoreListItem {
      attributes {
        content
      }
    }
    ... on CoreQuote {
      attributes {
        citation
      }
    }
    ... on CoreImage {
      attributes {
        url
        alt
        caption
        width
        height
      }
      mediaDetails {
        width
        height
      }
    }
    ... on CoreButton {
      attributes {
        text
        url
      }
    }
  }
`;

/**
 * A page by URI, such as `/` or `/solutions/security/`. Also returns the
 * resource terms, so the resource list block can label its filters.
 */
export const pageQuery = /* GraphQL */ `
  query AcmePage($uri: ID!, $asPreview: Boolean) {
    page(id: $uri, idType: URI, asPreview: $asPreview) {
      databaseId
      uri
      isFrontPage
      rawTitle
      acmeSeo {
        ...AcmeSeoFields
      }
      editorBlocks(flat: true) {
        ...AcmeEditorBlock
      }
    }
    acmeResourceTypes(first: 100) {
      nodes {
        slug
        name
      }
    }
    acmeTopics(first: 100) {
      nodes {
        slug
        name
      }
    }
  }
  ${blockFields}
  ${seoFields}
  ${mediaItemFields}
`;

export const pageUrisQuery = /* GraphQL */ `
  query AcmePageUris {
    pages(first: 100, where: { status: PUBLISH }) {
      nodes {
        uri
        isFrontPage
      }
    }
  }
`;

const menuItemFields = /* GraphQL */ `
  fragment AcmeMenuItem on MenuItem {
    id
    parentId
    order
    label
    url
    description
  }
`;

export const siteSettingsQuery = /* GraphQL */ `
  query AcmeSiteSettings {
    generalSettings {
      url
    }
    acmeSiteSettings {
      siteName
      frontendUrl
      legal
      defaultSeo {
        ...AcmeSeoFields
      }
    }
    primary: menuItems(where: { location: ACME_PRIMARY }, first: 100) {
      nodes {
        ...AcmeMenuItem
      }
    }
    cta: menuItems(where: { location: ACME_CTA }, first: 100) {
      nodes {
        ...AcmeMenuItem
      }
    }
    footer: menuItems(where: { location: ACME_FOOTER }, first: 100) {
      nodes {
        ...AcmeMenuItem
      }
    }
  }
  ${menuItemFields}
  ${seoFields}
  ${mediaItemFields}
`;

export const redirectsQuery = /* GraphQL */ `
  query AcmeRedirects {
    acmeRedirects {
      source
      destination
      permanent
    }
  }
`;

export const resourcesQuery = /* GraphQL */ `
  query AcmeResources($type: String, $topic: String, $search: String, $page: Int!, $pageSize: Int!) {
    acmeResourceSearch(type: $type, topic: $topic, search: $search, page: $page, pageSize: $pageSize) {
      total
      items {
        databaseId
        slug
        rawTitle
        rawExcerpt
        date
        orderedTypes {
          slug
          name
        }
        orderedTopics {
          slug
          name
        }
        featuredImage {
          node {
            ...AcmeMediaItem
          }
        }
        resourceDetails {
          url
          gated
        }
      }
    }
  }
  ${mediaItemFields}
`;
