import { describe, expect, it } from 'vitest';
import { blockTypes } from '../schemas/blocks.js';
import { pageSchema, resourceSchema, siteSettingsSchema } from '../schemas/site.js';
import { acmeContent, kitchenSinkPage, resourceListBlock } from './index.js';

describe('sample content', () => {
  it.each(acmeContent.pages.map((page) => [page.title, page] as const))(
    '%s page matches the schema',
    (_title, page) => {
      expect(() => pageSchema.parse(page)).not.toThrow();
    },
  );

  it('resources and site settings match their schemas', () => {
    for (const resource of acmeContent.resources) resourceSchema.parse(resource);
    siteSettingsSchema.parse(acmeContent.siteSettings);
  });

  it('kitchen-sink page uses every block type', () => {
    const used = new Set(kitchenSinkPage.blocks.map((block) => block.type));
    expect([...used].toSorted()).toEqual(blockTypes.toSorted());
  });

  it('block keys are unique within each page', () => {
    for (const page of acmeContent.pages) {
      const keys = page.blocks.map((block) => block.key);
      expect(new Set(keys).size, page.title).toBe(keys.length);
    }
  });

  it('every resource uses a type and topics the resource list can filter by', () => {
    const types = new Set(resourceListBlock.filters.types.map((term) => term.slug));
    const topics = new Set(resourceListBlock.filters.topics.map((term) => term.slug));
    for (const resource of acmeContent.resources) {
      expect(types).toContain(resource.type.slug);
      for (const topic of resource.topics) expect(topics).toContain(topic.slug);
    }
  });
});
