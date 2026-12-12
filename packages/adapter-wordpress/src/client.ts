import type { WordPressFetch, WordPressFetchRequest } from './adapter.js';

export interface GraphqlFetchOptions {
  /** The WPGraphQL endpoint, such as `https://cms.example.com/graphql`. */
  endpoint: string;
  /**
   * A WordPress user and Application Password, used only for preview
   * requests: unpublished changes are visible to signed-in users only.
   */
  previewAuth?: { username: string; password: string };
  /** Extra `fetch` options per request, such as Next.js cache settings. */
  init?: (request: WordPressFetchRequest) => RequestInit;
  /** Defaults to the global `fetch`. */
  fetch?: typeof globalThis.fetch;
}

/** Thrown when WPGraphQL answers with an HTTP error or a GraphQL `errors` list. */
export class WordPressRequestError extends Error {
  override readonly name = 'WordPressRequestError';
  readonly status: number;
  readonly errors: unknown[];

  constructor(message: string, status: number, errors: unknown[] = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

interface GraphqlResponse {
  data?: unknown;
  errors?: { message?: string }[];
}

/** A `WordPressFetch` that posts queries to a WPGraphQL endpoint. */
export function createGraphqlFetch(options: GraphqlFetchOptions): WordPressFetch {
  const { endpoint, previewAuth, init, fetch = globalThis.fetch } = options;

  return async <Result>(request: WordPressFetchRequest): Promise<Result> => {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (request.preview) {
      if (!previewAuth) {
        throw new Error(
          'Preview needs a WordPress user and Application Password (WORDPRESS_PREVIEW_USER, WORDPRESS_PREVIEW_PASSWORD).',
        );
      }
      const credentials = btoa(`${previewAuth.username}:${previewAuth.password}`);
      headers.authorization = `Basic ${credentials}`;
    }

    const response = await fetch(endpoint, {
      ...init?.(request),
      method: 'POST',
      headers,
      body: JSON.stringify({ query: request.query, variables: request.variables }),
    });

    let body: GraphqlResponse;
    try {
      body = (await response.json()) as GraphqlResponse;
    } catch {
      throw new WordPressRequestError(
        `WordPress returned ${response.status} with a body that is not JSON.`,
        response.status,
      );
    }
    if (!response.ok || (body.errors && body.errors.length > 0)) {
      const messages = (body.errors ?? []).map((error) => error.message).filter(Boolean);
      throw new WordPressRequestError(
        `WordPress GraphQL request failed (${response.status})${messages.length > 0 ? `: ${messages.join('; ')}` : ''}`,
        response.status,
        body.errors ?? [],
      );
    }
    return body.data as Result;
  };
}
