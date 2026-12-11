import { expect, expectNoAxeViolations, test } from './fixtures';

const pages = [
  { path: '/', title: 'Acme Cloud: one platform for deploys, observability, and access' },
  { path: '/pricing', title: 'Pricing | Acme Cloud' },
  { path: '/resources', title: 'Resources | Acme Cloud' },
  { path: '/kitchen-sink', title: 'Every block | Acme Cloud' },
];

for (const { path, title } of pages) {
  test.describe(path, () => {
    test('renders with one h1, a title, and landmarks', async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(title);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('main')).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
    });

    test('has no axe violations', async ({ page }) => {
      await page.goto(path);
      await expectNoAxeViolations(page);
    });
  });
}

test('the home page is prerendered: its HTML is identical on every request', async ({
  request,
}) => {
  const first = await (await request.get('/')).text();
  const second = await (await request.get('/')).text();
  expect(first).toContain('Ship, observe, and secure every service from one place');
  expect(second).toBe(first);
});

test('the hero image is the only high-priority image', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('img[fetchpriority="high"]')).toHaveCount(1);
  await expect(
    page.locator('main section').first().locator('img[fetchpriority="high"]'),
  ).toHaveCount(1);
});
