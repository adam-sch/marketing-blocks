import type { Image } from '@marketing-blocks/content';
import type { AnchorHTMLAttributes, ComponentType, ReactNode } from 'react';
import { preload } from 'react-dom';

export interface ImageProps {
  image: Image;
  /** Layout hint for responsive image components such as `next/image`. */
  sizes?: string;
  /** Load eagerly at high priority and preload. Use it for the LCP image only. */
  priority?: boolean;
  className?: string;
}

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  href: string;
  children: ReactNode;
}

/**
 * The framework-specific pieces a block needs. Defaults are a plain `<img>`
 * and `<a>`, so blocks render anywhere; a Next.js app passes `next/image`
 * and `next/link` wrappers instead.
 */
export interface BlockComponents {
  Image: ComponentType<ImageProps>;
  Link: ComponentType<LinkProps>;
}

export function DefaultImage({ image, priority = false, className }: ImageProps) {
  if (priority) {
    // Hoists <link rel="preload"> into <head>, on the server and the client.
    preload(image.src, { as: 'image', fetchPriority: 'high' });
  }
  return (
    <img
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={className}
      style={
        image.blurDataUrl
          ? { backgroundImage: `url("${image.blurDataUrl}")`, backgroundSize: 'cover' }
          : undefined
      }
    />
  );
}

export function DefaultLink({ href, children, ...rest }: LinkProps) {
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}

export const defaultComponents: BlockComponents = {
  Image: DefaultImage,
  Link: DefaultLink,
};

export function resolveComponents(overrides?: Partial<BlockComponents>): BlockComponents {
  return overrides ? { ...defaultComponents, ...overrides } : defaultComponents;
}

/** Props every block component accepts. */
export interface BlockProps<TBlock> {
  block: TBlock;
  components?: Partial<BlockComponents>;
}
