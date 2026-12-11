import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';

interface FocusStop {
  name: string;
  /**
   * The element draws a focus indicator, or a close ancestor does: a label
   * around a visually hidden radio, or a card that outlines itself with
   * `:has(:focus-visible)`. Native media controls draw their own.
   */
  indicated: boolean;
  visible: boolean;
}

/** Describes the focused element: what it is, and whether a person can see it and its focus. */
function focusStop(page: Page): Promise<FocusStop | null> {
  return page.evaluate(() => {
    const element = document.activeElement as HTMLElement | null;
    if (!element || element === document.body) return null;
    const draws = (target: Element) => {
      const style = getComputedStyle(target);
      const outline = style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) > 0;
      return outline || style.boxShadow !== 'none';
    };
    let indicated = element instanceof HTMLMediaElement && element.controls;
    for (let node: Element | null = element, depth = 0; node && depth < 4 && !indicated; depth++) {
      indicated = draws(node);
      node = node.parentElement;
    }
    // A visually hidden control (such as the billing radio) is seen through its label.
    const target = element.closest('label') ?? element;
    const rect = target.getBoundingClientRect();
    const name =
      element.getAttribute('aria-label') ||
      element.textContent?.trim().replace(/\s+/g, ' ').slice(0, 60) ||
      element.tagName.toLowerCase();
    return {
      name: `${element.tagName.toLowerCase()} "${name}"`,
      indicated,
      visible: rect.width > 0 && rect.height > 0,
    };
  });
}

test.describe('keyboard', () => {
  test.skip(({ isMobile }) => isMobile, 'Tab navigation is a desktop concern');

  test('every stop on the kitchen-sink page is visible and shows focus, and Tab reaches the footer', async ({
    page,
  }) => {
    await page.goto('/kitchen-sink');
    const problems: string[] = [];
    let reachedFooter = false;
    // Generous upper bound; the page has fewer stops than this.
    for (let step = 0; step < 300; step++) {
      await page.keyboard.press('Tab');
      const stop = await focusStop(page);
      if (!stop) break;
      if (!stop.visible) problems.push(`${stop.name} is focused but not visible`);
      if (!stop.indicated) problems.push(`${stop.name} shows no focus indicator`);
      if (await page.evaluate(() => Boolean(document.activeElement?.closest('footer')))) {
        reachedFooter = true;
        break;
      }
    }
    expect(problems).toEqual([]);
    expect(reachedFooter, 'Tab never reached the footer').toBe(true);
  });

  test('FAQ answers open and close with Enter and Space', async ({ page }) => {
    await page.goto('/kitchen-sink');
    const summary = page.locator('details summary').first();
    const details = page.locator('details').first();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await page.keyboard.press('Space');
    await expect(details).not.toHaveAttribute('open', '');
  });

  test('the billing period switches with the arrow keys', async ({ page }) => {
    await page.goto('/pricing');
    const annual = page.getByRole('radio', { name: 'Annual' });
    const monthly = page.getByRole('radio', { name: 'Monthly' });
    const checked = (await annual.isChecked()) ? annual : monthly;
    const other = checked === annual ? monthly : annual;
    await checked.focus();
    await page.keyboard.press(checked === annual ? 'ArrowLeft' : 'ArrowRight');
    await expect(other).toBeChecked();
    await expect(other).toBeFocused();
  });
});
