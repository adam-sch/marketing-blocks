import type { Resource, ResourceResults } from '@marketing-blocks/content';
import type { ResourcesQueryResult, WpResource } from '../types.js';
import { compact, type Draft, mapMediaItem, mapTerm, opt } from './common.js';

export function mapResource(resource: WpResource): Draft<Resource> {
  return compact({
    id: String(resource.databaseId),
    slug: opt(resource.slug),
    title: opt(resource.rawTitle),
    summary: opt(resource.rawExcerpt),
    type: mapTerm(resource.orderedTypes?.[0]),
    topics: (resource.orderedTopics ?? []).flatMap((topic) => mapTerm(topic) ?? []),
    // WordPress dates are local date-times, such as `2026-10-14T09:00:00`.
    publishedAt: resource.date?.slice(0, 10),
    href: opt(resource.resourceDetails?.url),
    image: mapMediaItem(resource.featuredImage?.node),
    gated: resource.resourceDetails?.gated ?? false,
  });
}

export function mapResourceResults(result: ResourcesQueryResult): Draft<ResourceResults> {
  const search = result.acmeResourceSearch;
  return {
    items: (search?.items ?? []).flatMap((item) => (item ? [mapResource(item)] : [])),
    total: opt(search?.total),
  };
}
