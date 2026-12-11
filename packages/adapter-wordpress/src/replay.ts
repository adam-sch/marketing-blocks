import type { WordPressFetch, WordPressFetchRequest } from './adapter.js';

/** The key a recorded response is stored under: the operation name and its variables. */
export function requestKey({
  query,
  variables,
}: Pick<WordPressFetchRequest, 'query' | 'variables'>) {
  const operation = /\bquery\s+(\w+)/.exec(query)?.[1] ?? 'anonymous';
  return `${operation} ${JSON.stringify(variables)}`;
}

/** A `WordPressFetch` that answers from recorded responses and fails on anything else. */
export function createReplayFetch(recorded: Record<string, unknown>): WordPressFetch {
  return async <Result>(request: WordPressFetchRequest) => {
    const key = requestKey(request);
    if (!(key in recorded)) throw new Error(`No recorded response for ${key}`);
    return structuredClone(recorded[key]) as Result;
  };
}
