import { expect, test } from './fixtures';

const GOOGLEBOT = 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)';

test('CMS redirects answer with real status codes', async ({ request }) => {
  const permanent = await request.get('/plans', { maxRedirects: 0 });
  expect(permanent.status()).toBe(308);
  expect(permanent.headers().location).toBe('/pricing');

  const temporary = await request.get('/spring-webinar', { maxRedirects: 0 });
  expect(temporary.status()).toBe(307);
  expect(temporary.headers().location).toBe('/resources?type=webinar');
});

test('a redirect lands on the destination page', async ({ page }) => {
  await page.goto('/learn');
  await expect(page).toHaveURL(/\/resources$/);
});

test.describe('an unknown page', () => {
  // The browser logs the 404 response as a console error.
  test.use({ allowedConsoleErrors: [/status of 404/] });

  test('shows the 404 page and is not indexed', async ({ page }) => {
    await page.goto('/no-such-page');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

test('crawlers get a 404 status for an unknown page', async ({ request }) => {
  const response = await request.get('/no-such-page', {
    headers: { 'user-agent': GOOGLEBOT },
  });
  expect(response.status()).toBe(404);
});

test('the home page is not reachable at its own slug', async ({ request }) => {
  const response = await request.get('/home', {
    headers: { 'user-agent': GOOGLEBOT },
  });
  expect(response.status()).toBe(404);
});

test('noindex pages are marked and left out of the sitemap', async ({ page, request }) => {
  await page.goto('/kitchen-sink');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);

  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('<loc>https://acme-cloud.example/pricing</loc>');
  expect(sitemap).not.toContain('kitchen-sink');
});

test('pages declare a canonical URL', async ({ page }) => {
  await page.goto('/pricing');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://acme-cloud.example/pricing',
  );
});
