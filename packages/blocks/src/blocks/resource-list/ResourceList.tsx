import {
  getPagination,
  type Pagination,
  parseResourceQuery,
  type ResourceListBlock,
  type ResourceQuery,
  type ResourceResults,
  resourceParamNames,
  resourceQueryHref,
  type SearchParams,
} from '@marketing-blocks/content';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type BlockComponents, type BlockProps, resolveComponents } from '../../components.js';
import { cx } from '../../lib/cx.js';
import { pageWindow } from '../../lib/page-window.js';
import { Section } from '../../ui/Section.js';
import { headingId, SectionHeader } from '../../ui/SectionHeader.js';
import { ResourceCard } from './ResourceCard.js';

export interface ResourceListProps extends BlockProps<ResourceListBlock> {
  /**
   * The request's query string as an object: in Next.js, the page's awaited
   * `searchParams`. Filter, search, and page state live here, not in React state.
   */
  searchParams: SearchParams;
  /** Results for the current query, fetched on the server (see `loadResourceLists`). */
  results: ResourceResults;
  /** Path of the current page, such as `/resources`. Filter and page links point here. */
  pathname: string;
}

const fieldClass =
  'mt-1 block min-h-11 w-full rounded-lg border border-muted bg-white px-3 text-ink focus-visible:outline-2 focus-visible:outline-heading focus-visible:outline-offset-2';

const labelClass = 'block font-heading font-semibold text-heading text-sm';

function FilterForm({
  block,
  query,
  pathname,
}: {
  block: ResourceListBlock;
  query: ResourceQuery;
  pathname: string;
}) {
  const { types, topics } = block.filters;
  const fieldId = (name: string) => `${block.key}-${name}`;

  return (
    // A plain GET form: submitting loads `pathname?q=…&type=…&topic=…` and the server renders the results.
    // biome-ignore lint/a11y/useSemanticElements: role="search" on a form is a landmark in every browser; the newer <search> element is not.
    <form
      method="get"
      action={pathname}
      role="search"
      aria-label="Filter resources"
      className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]"
    >
      {block.showSearch && (
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor={fieldId('search')} className={labelClass}>
            Search
          </label>
          <input
            id={fieldId('search')}
            type="search"
            name={resourceParamNames.search}
            defaultValue={query.search ?? ''}
            className={fieldClass}
          />
        </div>
      )}
      {types.length > 0 && (
        <div>
          <label htmlFor={fieldId('type')} className={labelClass}>
            Type
          </label>
          <select
            id={fieldId('type')}
            name={resourceParamNames.type}
            defaultValue={query.type ?? ''}
            className={fieldClass}
          >
            <option value="">All types</option>
            {types.map((term) => (
              <option key={term.slug} value={term.slug}>
                {term.label}
              </option>
            ))}
          </select>
        </div>
      )}
      {topics.length > 0 && (
        <div>
          <label htmlFor={fieldId('topic')} className={labelClass}>
            Topic
          </label>
          <select
            id={fieldId('topic')}
            name={resourceParamNames.topic}
            defaultValue={query.topic ?? ''}
            className={fieldClass}
          >
            <option value="">All topics</option>
            {topics.map((term) => (
              <option key={term.slug} value={term.slug}>
                {term.label}
              </option>
            ))}
          </select>
        </div>
      )}
      <button
        type="submit"
        className="min-h-11 rounded-lg bg-accent px-5 font-heading font-semibold text-white hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-heading focus-visible:outline-offset-2"
      >
        Apply filters
      </button>
    </form>
  );
}

const pageLinkClass =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-3 font-heading font-semibold focus-visible:outline-2 focus-visible:outline-heading focus-visible:outline-offset-2';

function PaginationNav({
  pagination,
  query,
  pathname,
  Link,
}: {
  pagination: Pagination;
  query: ResourceQuery;
  pathname: string;
  Link: BlockComponents['Link'];
}) {
  if (pagination.totalPages <= 1) return null;
  const href = (page: number) => resourceQueryHref(pathname, { ...query, page });

  return (
    <nav aria-label="Pagination" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {pagination.hasPrevious && (
        <Link
          href={href(pagination.page - 1)}
          className={cx(pageLinkClass, 'text-accent hover:bg-band')}
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
          Previous<span className="sr-only"> page</span>
        </Link>
      )}
      <ul className="flex flex-wrap items-center gap-1">
        {pageWindow(pagination.page, pagination.totalPages).map((item, index) =>
          item === 'gap' ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: gaps have no identity of their own.
            <li key={`gap-${index}`} aria-hidden="true" className="px-2 text-muted">
              …
            </li>
          ) : (
            <li key={item}>
              {item === pagination.page ? (
                <span aria-current="page" className={cx(pageLinkClass, 'bg-accent text-white')}>
                  <span className="sr-only">Page </span>
                  {item}
                </span>
              ) : (
                <Link href={href(item)} className={cx(pageLinkClass, 'text-accent hover:bg-band')}>
                  <span className="sr-only">Page </span>
                  {item}
                </Link>
              )}
            </li>
          ),
        )}
      </ul>
      {pagination.hasNext && (
        <Link
          href={href(pagination.page + 1)}
          className={cx(pageLinkClass, 'text-accent hover:bg-band')}
        >
          Next<span className="sr-only"> page</span>
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      )}
    </nav>
  );
}

function summary(pagination: Pagination, total: number, query: ResourceQuery): string {
  const noun = total === 1 ? 'resource' : 'resources';
  const range =
    total === 0 ? `0 ${noun}` : `${pagination.from}–${pagination.to} of ${total} ${noun}`;
  return query.search ? `Showing ${range} matching “${query.search}”` : `Showing ${range}`;
}

/**
 * A resource center: search, type and topic filters, results, and
 * pagination. It is a server component with no client JavaScript; filter
 * state lives in the URL, so every state has a shareable link and the
 * whole thing works with JavaScript turned off.
 */
export function ResourceList({
  block,
  components,
  searchParams,
  results,
  pathname,
}: ResourceListProps) {
  const resolved = resolveComponents(components);
  const id = headingId(block.key);
  const query = parseResourceQuery(searchParams, block);
  const pagination = getPagination(results.total, query.page, query.pageSize);
  const filtered = Boolean(query.type || query.topic || query.search);
  const outOfRange = results.total > 0 && results.items.length === 0;

  return (
    <Section anchor={block.anchor} labelledBy={block.heading ? id : undefined}>
      <SectionHeader id={id} heading={block.heading} intro={block.intro} align="start" />
      <FilterForm block={block} query={query} pathname={pathname} />

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-4 border-rule border-b pb-4">
        <p role="status" className="text-muted">
          {summary(pagination, results.total, query)}
        </p>
        {filtered && (
          <resolved.Link
            href={pathname}
            className="rounded-sm font-heading font-semibold text-accent underline underline-offset-4 hover:text-accent-strong focus-visible:outline-2 focus-visible:outline-heading focus-visible:outline-offset-2"
          >
            Clear filters
          </resolved.Link>
        )}
      </div>

      {results.items.length > 0 ? (
        <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {results.items.map((resource) => (
            <li key={resource.id}>
              <ResourceCard resource={resource} components={resolved} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8 rounded-2xl bg-band p-10 text-center">
          <p className="font-heading font-semibold text-heading text-lg">
            {outOfRange
              ? 'There are no results on this page.'
              : 'No resources match these filters.'}
          </p>
          <p className="mt-2 text-muted">
            {outOfRange ? (
              <resolved.Link
                href={resourceQueryHref(pathname, { ...query, page: 1 })}
                className="font-semibold text-accent underline underline-offset-4"
              >
                Go to the first page
              </resolved.Link>
            ) : (
              'Try another topic or a shorter search.'
            )}
          </p>
        </div>
      )}

      <PaginationNav
        pagination={pagination}
        query={query}
        pathname={pathname}
        Link={resolved.Link}
      />
    </Section>
  );
}
