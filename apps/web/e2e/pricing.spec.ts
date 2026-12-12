import { expect, test } from './fixtures';

test('the billing toggle switches prices', async ({ page }) => {
  await page.goto('/pricing');
  const team = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: 'Team' }) });
  // Both prices are in the HTML; the toggle decides which one shows.
  await expect(team.getByText('$20', { exact: true })).toBeVisible();
  // The radio is visually hidden; people click its label.
  await page.locator('label', { has: page.getByRole('radio', { name: 'Monthly' }) }).click();
  await expect(page.getByRole('radio', { name: 'Monthly' })).toBeChecked();
  await expect(team.getByText('$25', { exact: true })).toBeVisible();
  await expect(team.getByText('$20', { exact: true })).toBeHidden();
});

test('the FAQ publishes FAQPage structured data', async ({ page }) => {
  await page.goto('/pricing');
  const data = await page.locator('script[type="application/ld+json"]').allTextContents();
  const faq = data.map((text) => JSON.parse(text)).find((item) => item['@type'] === 'FAQPage');
  expect(faq?.mainEntity?.[0]?.name).toBe('Can I change plans later?');
});
