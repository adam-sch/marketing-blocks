import type { VideoMedia } from '@marketing-blocks/content';
import { preload } from 'react-dom';
import { cx } from '../lib/cx.js';

const mimeTypes: Record<string, string> = {
  mp4: 'video/mp4',
  webm: 'video/webm',
  mov: 'video/quicktime',
};

function videoType(src: string): string | undefined {
  const extension = new URL(src, 'https://x.invalid').pathname.split('.').pop()?.toLowerCase();
  return extension ? mimeTypes[extension] : undefined;
}

export interface VideoPlayerProps {
  video: VideoMedia;
  /** Preload the poster frame; use when the video is the LCP element. */
  priority?: boolean;
  className?: string;
}

/**
 * Native video with controls. It never autoplays, loads only metadata until
 * played, and includes caption tracks when the content provides them.
 */
export function VideoPlayer({ video, priority = false, className }: VideoPlayerProps) {
  if (priority && video.poster) {
    preload(video.poster.src, { as: 'image', fetchPriority: 'high' });
  }
  return (
    // biome-ignore lint/a11y/useMediaCaption: caption tracks come from content and render below.
    <video
      controls
      playsInline
      preload="metadata"
      poster={video.poster?.src}
      width={video.width}
      height={video.height}
      aria-label={video.title}
      className={cx('h-auto w-full bg-heading', className)}
    >
      <source src={video.src} type={videoType(video.src)} />
      {video.captions?.map((track, index) => (
        <track
          key={track.src}
          kind="captions"
          src={track.src}
          srcLang={track.srcLang}
          label={track.label}
          default={index === 0}
        />
      ))}
    </video>
  );
}
