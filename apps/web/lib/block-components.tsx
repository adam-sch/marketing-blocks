import type { BlockComponents, ImageProps, LinkProps } from '@marketing-blocks/blocks';
import NextImage from 'next/image';
import NextLink from 'next/link';

function Image({ image, sizes, priority = false, className }: ImageProps) {
  return (
    <NextImage
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      preload={priority}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      placeholder={image.blurDataUrl ? 'blur' : 'empty'}
      blurDataURL={image.blurDataUrl}
      className={className}
    />
  );
}

/** Site paths go through `next/link` for client-side navigation; everything else is a plain link. */
export function isInternalHref(href: string): boolean {
  return href.startsWith('/') && !href.startsWith('//');
}

function Link({ href, children, ...rest }: LinkProps) {
  if (isInternalHref(href)) {
    return (
      <NextLink href={href} {...rest}>
        {children}
      </NextLink>
    );
  }
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}

export const blockComponents: BlockComponents = { Image, Link };
