import type { Media } from '@marketing-blocks/content';
import type { BlockComponents } from '../components.js';
import { cx } from '../lib/cx.js';
import { LottiePlayer } from './LottiePlayer.js';
import { VideoPlayer } from './VideoPlayer.js';

export interface MediaViewProps {
  media: Media;
  Image: BlockComponents['Image'];
  priority?: boolean;
  sizes?: string;
  className?: string;
}

/** Renders an image, video, or Lottie animation from the shared media model. */
export function MediaView({ media, Image, priority = false, sizes, className }: MediaViewProps) {
  switch (media.kind) {
    case 'image':
      return (
        <Image
          image={media}
          priority={priority}
          sizes={sizes}
          className={cx('h-auto w-full', className)}
        />
      );
    case 'video':
      return <VideoPlayer video={media} priority={priority} className={className} />;
    case 'lottie':
      return (
        <LottiePlayer
          media={media}
          className={className}
          poster={
            <Image
              image={media.poster}
              priority={priority}
              sizes={sizes}
              className="h-auto w-full"
            />
          }
        />
      );
  }
}
