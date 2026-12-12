import type { Resource, ResourceResults } from '@marketing-blocks/content';
import type { ResourcesQueryResult } from '../sanity.types.js';
import { compact, type Draft, mapArray, opt } from './common.js';
import { mapImage } from './image.js';

type SanityResource = ResourcesQueryResult['items'][number];

function term(value: { label: string | null; slug: string | null } | null) {
  return value ? compact({ slug: opt(value.slug), label: opt(value.label) }) : undefined;
}

export function mapResource(resource: SanityResource): Draft<Resource> {
  return compact({
    id: resource._id,
    slug: opt(resource.slug),
    title: opt(resource.title),
    summary: opt(resource.summary),
    type: term(resource.type),
    topics: mapArray(resource.topics, term),
    publishedAt: opt(resource.publishedAt),
    href: opt(resource.href),
    image: mapImage(resource.image),
    gated: resource.gated ?? false,
  });
}

export function mapResourceResults(result: ResourcesQueryResult): Draft<ResourceResults> {
  return { items: result.items.map(mapResource), total: result.total };
}
