import type { MediaBlock as MediaBlockData } from '@marketing-blocks/content';
import { type BlockProps, resolveComponents } from '../../components.js';
import { MediaView } from '../../media/MediaView.js';
import { Section } from '../../ui/Section.js';

/** A standalone image, video, or Lottie animation with an optional caption. */
export function MediaBlock({ block, components }: BlockProps<MediaBlockData>) {
  const { Image } = resolveComponents(components);
  return (
    <Section anchor={block.anchor}>
      <figure className="mx-auto max-w-5xl">
        <MediaView
          media={block.media}
          Image={Image}
          sizes="(min-width: 1024px) 1024px, 100vw"
          className="rounded-2xl"
        />
        {block.caption && (
          <figcaption className="mt-4 text-center text-muted text-sm">{block.caption}</figcaption>
        )}
      </figure>
    </Section>
  );
}
