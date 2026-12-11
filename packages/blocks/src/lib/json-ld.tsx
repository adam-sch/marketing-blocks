import { type FaqItem, richTextToPlainText } from '@marketing-blocks/content';

export type JsonLdData = Record<string, unknown>;

/**
 * Serializes structured data for a `<script type="application/ld+json">`.
 * `<`, `>`, and `&` are escaped so content can never close the script tag
 * early, and U+2028/U+2029 are escaped for older JavaScript parsers.
 */
const LINE_SEPARATOR = String.fromCharCode(0x2028);
const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

export function serializeJsonLd(data: JsonLdData): string {
  return JSON.stringify(data)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll(LINE_SEPARATOR, '\\u2028')
    .replaceAll(PARAGRAPH_SEPARATOR, '\\u2029');
}

export function JsonLd({ data }: { data: JsonLdData }) {
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: the JSON is escaped by serializeJsonLd.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}

/** schema.org FAQPage for a list of questions, with answers as plain text. */
export function faqPageJsonLd(items: FaqItem[]): JsonLdData {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: richTextToPlainText(item.answer),
      },
    })),
  };
}
