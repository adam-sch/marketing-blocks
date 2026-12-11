import { evaluate, parse } from 'groq-js';
import type { SanityFetch } from './adapter.js';

/** A Sanity document as it appears in a dataset export (NDJSON, one per line). */
export interface SanityDocument {
  _id: string;
  _type: string;
  [field: string]: unknown;
}

const DRAFT_PREFIX = 'drafts.';

/**
 * What the `published` and `drafts` perspectives see: published reads skip
 * drafts, and preview reads put each draft in place of its published
 * document, under the published id, as the Content Lake does.
 */
export function applyPerspective(
  documents: readonly SanityDocument[],
  preview: boolean,
): SanityDocument[] {
  const published = documents.filter((doc) => !doc._id.startsWith(DRAFT_PREFIX));
  if (!preview) return published;

  const drafts = new Map(
    documents
      .filter((doc) => doc._id.startsWith(DRAFT_PREFIX))
      .map((doc) => {
        const id = doc._id.slice(DRAFT_PREFIX.length);
        return [id, { ...doc, _id: id, _originalId: doc._id }] as const;
      }),
  );
  const overlaid = published.map((doc) => drafts.get(doc._id) ?? doc);
  const unpublished = [...drafts.values()].filter(
    (draft) => !published.some((doc) => doc._id === draft._id),
  );
  return [...overlaid, ...unpublished];
}

/**
 * A `SanityFetch` that runs GROQ locally, with groq-js, over documents in
 * memory instead of calling the Sanity API. Tests use it to run the real
 * queries against a known dataset, and it can serve a dataset export offline.
 */
export function createDatasetFetch(documents: readonly SanityDocument[]): SanityFetch {
  return async <Result>({ query, params, preview }: Parameters<SanityFetch>[0]) => {
    const tree = parse(query, { params });
    const value = await evaluate(tree, { dataset: applyPerspective(documents, preview), params });
    return (await value.get()) as Result;
  };
}
