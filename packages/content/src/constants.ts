/*
 * Fixed option lists from the content model, with no dependency on Zod, so
 * client components can import them (`@marketing-blocks/content/constants`)
 * without shipping the schemas to the browser.
 */

/** Icon names the block library knows how to draw. CMS editors pick from this list. */
export const featureIconNames = [
  'analytics',
  'bolt',
  'cloud',
  'code',
  'globe',
  'lock',
  'shield',
  'support',
  'users',
  'workflow',
] as const;

export const billingPeriods = ['monthly', 'annual'] as const;

export const formProviders = ['hubspot', 'marketo', 'custom'] as const;
