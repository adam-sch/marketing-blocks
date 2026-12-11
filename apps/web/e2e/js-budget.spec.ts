import { readFileSync } from 'node:fs';
import { expect, test } from './fixtures';

/*
 * JavaScript budgets per route: the compressed size of every script a page
 * loads on first visit, as the browser received it. Budgets live in
 * js-budgets.json. Raise one deliberately, in the same pull request as the
 * change that needs it.
 */

interface Budgets {
  /** Kilobytes (1,000 bytes) of compressed JavaScript, keyed by path. */
  routes: Record<string, number>;
}

const budgets = JSON.parse(
  readFileSync(new URL('../js-budgets.json', import.meta.url), 'utf8'),
) as Budgets;

test.describe('JavaScript budget', () => {
  test.skip(({ isMobile }) => isMobile, 'The same scripts load on every viewport');

  for (const [path, budgetKb] of Object.entries(budgets.routes)) {
    test(`${path} loads at most ${budgetKb} kB of compressed JavaScript`, async ({ page }) => {
      const sizes = new Map<string, number>();
      page.on('requestfinished', async (request) => {
        if (request.resourceType() !== 'script') return;
        const { responseBodySize } = await request.sizes();
        sizes.set(request.url(), responseBodySize);
      });
      await page.goto(path, { waitUntil: 'networkidle' });

      const totalKb = [...sizes.values()].reduce((sum, size) => sum + size, 0) / 1000;
      test.info().annotations.push({
        type: 'javascript',
        description: `${totalKb.toFixed(1)} kB compressed in ${sizes.size} scripts`,
      });
      expect(sizes.size, 'no scripts were measured').toBeGreaterThan(0);
      expect(totalKb, `${path} JavaScript (kB, compressed)`).toBeLessThanOrEqual(budgetKb);
    });
  }
});
