import type { Block, ResourceListBlock } from '@marketing-blocks/content';

export type PageSegment =
  | { kind: 'static'; blocks: Block[]; firstIndex: number }
  | { kind: 'resourceList'; block: ResourceListBlock; firstIndex: number };

/**
 * Splits a page's blocks into runs of static blocks and single resource
 * lists, so each resource list can load its own results.
 */
export function pageSegments(blocks: Block[]): PageSegment[] {
  const segments: PageSegment[] = [];
  blocks.forEach((block, index) => {
    if (block.type === 'resourceList') {
      segments.push({ kind: 'resourceList', block, firstIndex: index });
      return;
    }
    const last = segments.at(-1);
    if (last?.kind === 'static') last.blocks.push(block);
    else segments.push({ kind: 'static', blocks: [block], firstIndex: index });
  });
  return segments;
}

/** Joins catch-all route segments into a normalized page slug: `['a', 'b']` → `a/b`, none → `''`. */
export function slugFromParams(segments: string[] | undefined): string {
  return (segments ?? []).map((segment) => decodeURIComponent(segment)).join('/');
}

/** The URL path for a page slug: `''` → `/`, `pricing` → `/pricing`. */
export function pathForSlug(slug: string): string {
  return `/${slug}`;
}
