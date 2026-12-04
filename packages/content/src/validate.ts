import { z } from 'zod';
import { type Block, blockSchema } from './schemas/blocks.js';
import {
  type Page,
  pageSchema,
  type Redirect,
  type Resource,
  type ResourceResults,
  redirectSchema,
  resourceResultsSchema,
  resourceSchema,
  type SiteSettings,
  siteSettingsSchema,
} from './schemas/site.js';

/** Thrown when an adapter produces data that doesn't match the normalized model. */
export class ContentValidationError extends Error {
  override readonly name = 'ContentValidationError';
  readonly source: string;
  readonly issues: z.core.$ZodIssue[];

  constructor(source: string, what: string, error: z.ZodError) {
    super(`[${source}] Invalid ${what}:\n${z.prettifyError(error)}`);
    this.source = source;
    this.issues = error.issues;
  }
}

export interface ValidateOptions {
  /** Where the data came from, such as `sanity` or `wordpress`. Shown in error messages. */
  source: string;
}

export interface InvalidBlock {
  index: number;
  /** The block's `type`, if it had a string one. */
  type: string | undefined;
  error: ContentValidationError;
}

export interface ParsePageOptions extends ValidateOptions {
  /**
   * `true` (the default) throws on any invalid block, so bad CMS data fails
   * loudly in development and CI. `false` drops invalid blocks and reports
   * them through `onInvalidBlock`, so one broken section doesn't take a
   * production page down. Page-level fields are always strict.
   */
  strict?: boolean;
  onInvalidBlock?: (invalid: InvalidBlock) => void;
}

function parseOrThrow<T>(
  schema: z.ZodType<T>,
  input: unknown,
  what: string,
  { source }: ValidateOptions,
): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new ContentValidationError(source, what, result.error);
  }
  return result.data;
}

const pageShellSchema = pageSchema.extend({ blocks: z.array(z.unknown()) });

function blockType(input: unknown): string | undefined {
  if (typeof input === 'object' && input !== null && 'type' in input) {
    return typeof input.type === 'string' ? input.type : undefined;
  }
  return undefined;
}

export function parsePage(input: unknown, options: ParsePageOptions): Page {
  const { strict = true, onInvalidBlock, source } = options;
  if (strict) {
    return parseOrThrow(pageSchema, input, 'page', options);
  }

  const shell = parseOrThrow(pageShellSchema, input, 'page', options);
  const blocks: Block[] = [];
  shell.blocks.forEach((candidate, index) => {
    const result = blockSchema.safeParse(candidate);
    if (result.success) {
      blocks.push(result.data);
      return;
    }
    const type = blockType(candidate);
    onInvalidBlock?.({
      index,
      type,
      error: new ContentValidationError(
        source,
        `block ${index} (${type ?? 'unknown type'}) on page "${shell.slug}"`,
        result.error,
      ),
    });
  });
  return { ...shell, blocks };
}

export function parseSiteSettings(input: unknown, options: ValidateOptions): SiteSettings {
  return parseOrThrow(siteSettingsSchema, input, 'site settings', options);
}

export function parseRedirects(input: unknown, options: ValidateOptions): Redirect[] {
  return parseOrThrow(z.array(redirectSchema), input, 'redirects', options);
}

export function parseResources(input: unknown, options: ValidateOptions): Resource[] {
  return parseOrThrow(z.array(resourceSchema), input, 'resources', options);
}

export function parseResourceResults(input: unknown, options: ValidateOptions): ResourceResults {
  return parseOrThrow(resourceResultsSchema, input, 'resource results', options);
}
