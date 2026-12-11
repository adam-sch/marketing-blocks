import { expect, test } from './fixtures';

/*
 * Visual snapshots of whole pages, desktop and mobile. Run them with
 * `pnpm test:visual:docker`, which uses the same Playwright image as CI, so
 * fonts and rendering match the committed baselines. Tagged @visual: the
 * regular end-to-end run skips them.
 */

const pages = ['/kitchen-sink', '/', '/pricing', '/resources'];

// Motion is off, so the marquee, Lottie and video show their still frames.
test.use({ reducedMotion: 'reduce' });

for (const path of pages) {
  test(`${path} looks the same @visual`, async ({ page }) => {
    await page.goto(path);
    // Load every image now rather than as it scrolls into view.
    await page.locator('img[loading="lazy"]').evaluateAll((images) => {
      for (const image of images) (image as HTMLImageElement).loading = 'eager';
    });
    await page.waitForFunction(() =>
      Array.from(document.images).every((image) => image.complete && image.naturalWidth > 0),
    );
    await page.evaluate(() => document.fonts.ready);
    const name = path === '/' ? 'home' : path.slice(1);
    await expect(page).toHaveScreenshot(`${name}.png`, {
      fullPage: true,
      animations: 'disabled',
      // Allows for anti-aliasing noise, not layout changes.
      maxDiffPixelRatio: 0.001,
    });
  });
}
