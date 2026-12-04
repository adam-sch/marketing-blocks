import type { LogoWallBlock } from '@marketing-blocks/content';
import { type BlockProps, resolveComponents } from '../../components.js';
import { Section } from '../../ui/Section.js';
import { headingId } from '../../ui/SectionHeader.js';
import { LogoMarquee } from './LogoMarquee.js';

/** Customer or partner logos, in a grid or a scrolling marquee. */
export function LogoWall({ block, components }: BlockProps<LogoWallBlock>) {
  const { Image } = resolveComponents(components);
  const id = headingId(block.key);

  const items = block.logos.map((logo) => (
    <li key={logo.src} className="flex shrink-0 items-center justify-center">
      <Image image={logo} className="h-12 w-auto" />
    </li>
  ));

  return (
    <Section anchor={block.anchor} labelledBy={block.heading ? id : undefined} className="sm:py-16">
      {block.heading && (
        <h2 id={id} className="mb-10 text-center font-heading font-semibold text-base text-muted">
          {block.heading}
        </h2>
      )}
      {block.marquee ? (
        <LogoMarquee>{items}</LogoMarquee>
      ) : (
        <ul className="grid grid-cols-2 items-center gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {items}
        </ul>
      )}
    </Section>
  );
}
