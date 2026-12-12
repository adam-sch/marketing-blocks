/**
 * What a mapper returns before validation: the normalized shape, with every
 * field allowed to be missing. Sanity returns `null` for empty fields, and the
 * mappers pass gaps through instead of inventing values, so the Zod schemas
 * in `@marketing-blocks/content` report them. Typing the output this way still
 * catches misspelled or extra fields at compile time.
 */
export type Draft<T> = T extends (infer U)[]
  ? Draft<U>[]
  : T extends object
    ? { [K in keyof T]?: Draft<T[K]> }
    : T;

/** Mapping context shared by every mapper for one query. */
export interface MapContext {
  /** The page picked as the home page in Site settings. Links to it point at `/`. */
  homePageId: string | null | undefined;
}

/** Turns Sanity's `null` into `undefined`, which is what optional normalized fields use. */
export function opt<T>(value: T | null | undefined): T | undefined {
  return value ?? undefined;
}

/** Drops keys whose value is `undefined`, so mapped objects match the normalized shape exactly. */
export function compact<T extends object>(object: T): T {
  return Object.fromEntries(Object.entries(object).filter(([, value]) => value !== undefined)) as T;
}

/** Maps a nullable array, dropping items the mapper returns `undefined` for. */
export function mapArray<T, U>(
  items: readonly T[] | null | undefined,
  map: (item: T) => U | undefined,
): U[] {
  return (items ?? []).flatMap((item) => {
    const mapped = map(item);
    return mapped === undefined ? [] : [mapped];
  });
}
