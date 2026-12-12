import type { FilterDefault } from '@sanity/client';

/**
 * Fields whose text is shown on the page as is. In preview, only these carry
 * stega encoding, the invisible markers that let the Presentation tool map a
 * string on the page back to its field. Everything else stays clean: enums
 * (`variant`, `kind`) and formats (`href`, `currency`) would fail validation
 * with markers in them, and values like `alt` or a stat's `value` aren't
 * clickable text.
 */
export const STEGA_TEXT_FIELDS: ReadonlySet<string> = new Set([
  'annualNote',
  'badge',
  'caption',
  'citation',
  'company',
  'description',
  'eyebrow',
  'features',
  'footnote',
  'heading',
  'intro',
  'label',
  'legal',
  'message',
  'name',
  'question',
  'quote',
  'role',
  'subheading',
  'summary',
  'text',
  'title',
]);

/** The field a source path ends in, skipping array indexes and keyed segments: `['features', 2]` → `features`. */
export function fieldName(sourcePath: readonly unknown[]): string | undefined {
  for (let index = sourcePath.length - 1; index >= 0; index -= 1) {
    const segment = sourcePath[index];
    if (typeof segment === 'string') return segment;
  }
  return undefined;
}

/** A stega `filter` that encodes only `STEGA_TEXT_FIELDS`. */
export const stegaFilter: FilterDefault = ({ sourcePath }) => {
  const field = fieldName(sourcePath);
  return field !== undefined && STEGA_TEXT_FIELDS.has(field);
};
