/**
 * The file name of an asset URL. Each CMS serves assets from its own host and
 * path; WordPress also renames uploads with an unknown inner extension
 * (`product-tour.en.vtt` becomes `product-tour.en_.vtt`), so that underscore
 * is dropped.
 */
export function assetFileName(url: string): string {
  return url.slice(url.lastIndexOf('/') + 1).replace(/_(?=\.)/g, '');
}

/**
 * Strips what legitimately differs between CMSs: document ids, block keys
 * (Sanity `_key`, Gutenberg `clientId`), and asset hosts. Everything else
 * must match exactly.
 */
export function comparable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(comparable);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => key !== 'id' && key !== 'key')
        .map(([key, field]) => [
          key,
          key === 'src' && typeof field === 'string' ? assetFileName(field) : comparable(field),
        ]),
    );
  }
  return value;
}
