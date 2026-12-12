import { BlockRenderer } from '@marketing-blocks/blocks';
import { type Page, parseResourceQuery, type SearchParams } from '@marketing-blocks/content';
import { blockComponents } from '@/lib/block-components';
import { getResources } from '@/lib/content';
import { pageSegments, pathForSlug } from '@/lib/page-segments';

/**
 * Renders a page's blocks. Resource lists read `searchParams`: empty for the
 * prerendered page, or the filters proxy.ts moved into the route for a
 * filtered request. Either way the results are in the initial HTML.
 */
export async function PageBlocks({
  page,
  searchParams = {},
}: {
  page: Page;
  searchParams?: SearchParams;
}) {
  const pathname = pathForSlug(page.slug);
  const segments = await Promise.all(
    pageSegments(page.blocks).map(async (segment) => {
      if (segment.kind === 'static') {
        return (
          <BlockRenderer
            key={segment.blocks[0]?.key}
            blocks={segment.blocks}
            pathname={pathname}
            components={blockComponents}
            firstIndex={segment.firstIndex}
          />
        );
      }
      const { block } = segment;
      const results = await getResources(parseResourceQuery(searchParams, block));
      return (
        <BlockRenderer
          key={block.key}
          blocks={[block]}
          pathname={pathname}
          searchParams={searchParams}
          resources={{ [block.key]: results }}
          components={blockComponents}
          firstIndex={segment.firstIndex}
        />
      );
    }),
  );
  return segments;
}
