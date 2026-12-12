import type { CustomValidator } from 'sanity';
import type { z } from 'zod';

/**
 * Builds a Sanity field validator from a Zod schema in `@marketing-blocks/content`,
 * so the Studio checks values with the same rules the adapter applies later.
 * Empty values pass; mark the field required separately.
 */
export function matchesSchema<T>(schema: z.ZodType<T>, message: string): CustomValidator<unknown> {
  return (value) => {
    if (value === undefined || value === null || value === '') return true;
    return schema.safeParse(value).success ? true : message;
  };
}
