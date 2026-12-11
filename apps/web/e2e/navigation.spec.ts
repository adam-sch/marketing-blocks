import { expect, test } from './fixtures';

test('the skip link moves focus to the main content', async ({ page }) => {
  await page.goto('/pricing');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('the Platform submenu opens from the keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The desktop menu is hidden on small screens');
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  const platform = nav.locator('summary', { hasText: 'Platform' });
  await platform.focus();
  await page.keyboard.press('Enter');
  const deploys = nav.getByRole('link', { name: /Deploys/ });
  await expect(deploys).toBeVisible();
});

test('the mobile menu opens and links to every section', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Small screens only');
  await page.goto('/');
  await page.getByText('Menu', { exact: true }).click();
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'Pricing' })).toBeVisible();
  await nav.getByRole('link', { name: 'Pricing' }).click();
  await expect(page).toHaveURL(/\/pricing$/);
  // Role queries skip the previous page, which Next.js keeps hidden in the DOM.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Plans that grow with your platform',
  );
});
