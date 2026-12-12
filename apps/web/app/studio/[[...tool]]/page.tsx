import { Studio } from './studio';

export { metadata, viewport } from 'next-sanity/studio';

/** Sanity Studio, embedded at /studio. Everything after the path is the Studio's own routing. */
export default function StudioPage() {
  return <Studio />;
}
