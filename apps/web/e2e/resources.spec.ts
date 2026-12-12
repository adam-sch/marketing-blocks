import { expect, test } from './fixtures';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('filters, searches, and paginates through plain GET requests', async ({ page }) => {
    await page.goto('/resources');
    const list = page.locator('section', { has: page.getByRole('search') });
    await expect(list.getByText(/^Showing 1–6 of \d+ resources$/)).toBeVisible();

    await list.getByLabel('Topic').selectOption('security');
    await list.getByRole('button', { name: 'Apply filters' }).click();
    await expect(page).toHaveURL(/\/resources\?.*topic=security/);
    await expect(list.getByText('Showing 1–4 of 4 resources')).toBeVisible();

    await list.getByLabel('Search').fill('checklist');
    await list.getByRole('button', { name: 'Apply filters' }).click();
    await expect(list.getByRole('article')).toHaveCount(1);
    await expect(list.getByRole('heading', { name: 'SOC 2 readiness checklist' })).toBeVisible();

    await list.getByRole('link', { name: 'Clear filters' }).click();
    await expect(page).toHaveURL(/\/resources$/);
    await page.getByRole('link', { name: /next/i }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(list.getByText(/^Showing 7–/)).toBeVisible();
  });
});

test('an unknown filter value falls back to all resources', async ({ page }) => {
  await page.goto('/resources?topic=not-a-topic&page=-4');
  await expect(page.getByText(/^Showing 1–6 of \d+ resources$/)).toBeVisible();
});

test('filtered results are in the HTML response', async ({ request }) => {
  const html = await (await request.get('/resources?topic=security')).text();
  expect(html).toContain('Showing 1–4 of 4 resources');
  expect(html).not.toContain('aria-busy');
});

test('filters work with JavaScript too', async ({ page }) => {
  await page.goto('/resources');
  const list = page.locator('section', { has: page.getByRole('search') });
  await list.getByLabel('Topic').selectOption('security');
  await list.getByRole('button', { name: 'Apply filters' }).click();
  await expect(page).toHaveURL(/\/resources\?.*topic=security/);
  await expect(list.getByText('Showing 1–4 of 4 resources')).toBeVisible();
  await page.getByRole('link', { name: 'Clear filters' }).click();
  await expect(page).toHaveURL(/\/resources$/);
  await expect(list.getByText(/^Showing 1–6 of \d+ resources$/)).toBeVisible();
});
