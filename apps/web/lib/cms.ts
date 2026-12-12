export const cmsNames = ['memory', 'sanity', 'wordpress'] as const;
export type CmsName = (typeof cmsNames)[number];

/**
 * Which CMS the site reads from, set with `CMS`. `memory` serves the Acme
 * Cloud sample content without any CMS, which is the default and what CI uses.
 */
export function resolveCms(value: string | undefined): CmsName {
  const name = value?.trim() || 'memory';
  if ((cmsNames as readonly string[]).includes(name)) return name as CmsName;
  throw new Error(`Unknown CMS "${name}". Set CMS to one of: ${cmsNames.join(', ')}.`);
}
