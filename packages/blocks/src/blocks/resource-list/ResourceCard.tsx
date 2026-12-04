import type { Resource } from '@marketing-blocks/content';
import { Lock } from 'lucide-react';
import type { BlockComponents } from '../../components.js';
import { formatDate } from '../../lib/format.js';

export interface ResourceCardProps {
  resource: Resource;
  components: BlockComponents;
}

/** One resource. The title link covers the whole card, so the card is one click target and one tab stop. */
export function ResourceCard({ resource, components: { Image, Link } }: ResourceCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-rule bg-white has-focus-visible:outline-2 has-focus-visible:outline-heading has-focus-visible:outline-offset-2 hover:shadow-md">
      {resource.image && (
        <Image
          image={resource.image}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-video h-auto w-full bg-band object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-6">
        <p className="flex items-center gap-2 font-heading font-semibold text-accent text-sm">
          {resource.type.label}
          {resource.gated && (
            <span className="inline-flex items-center gap-1 text-muted">
              <Lock aria-hidden="true" className="size-3.5" />
              Form required
            </span>
          )}
        </p>
        <h3 className="mt-2 font-heading font-semibold text-heading text-lg leading-snug">
          <Link
            href={resource.href}
            className="after:absolute after:inset-0 focus-visible:outline-none group-hover:underline"
          >
            {resource.title}
          </Link>
        </h3>
        <p className="mt-2 flex-1 text-muted">{resource.summary}</p>
        <p className="mt-4 text-muted text-sm">
          <time dateTime={resource.publishedAt}>{formatDate(resource.publishedAt)}</time>
          {resource.topics.length > 0 && (
            <>
              <span aria-hidden="true"> · </span>
              {resource.topics.map((topic) => topic.label).join(', ')}
            </>
          )}
        </p>
      </div>
    </article>
  );
}
