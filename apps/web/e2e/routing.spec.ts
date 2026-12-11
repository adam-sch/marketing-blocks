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
    const response = await page.goto('/no-such-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await expect(page.getByRole('banner')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});

test('unknown pages answer with a real 404 status', async ({ request }) => {
  for (const userAgent of [GOOGLEBOT, 'Mozilla/5.0 (X11; Linux x86_64) Chrome/140.0']) {
    for (const path of ['/no-such-page', '/no-such-page?topic=security', '/resource-query/abc']) {
      const response = await request.get(path, { headers: { 'user-agent': userAgent } });
      expect(response.status(), `${path} for ${userAgent}`).toBe(404);
      expect(await response.text()).toContain('Page not found');
    }
  }
});

test('the home page is not reachable at its own slug', async ({ request }) => {
  const response = await request.get('/home');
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

test('draft mode is off unless the site reads from Sanity with a token', async ({ request }) => {
  const response = await request.get('/api/draft-mode/enable?sanity-preview-secret=guess', {
    maxRedirects: 0,
  });
  expect(response.status()).toBe(404);
  expect(response.headers()['set-cookie'] ?? '').not.toContain('__prerender_bypass');
});

test('the Studio is served at /studio without the site chrome', async ({ request }) => {
  const response = await request.get('/studio');
  expect(response.status()).toBe(200);
  expect(await response.text()).not.toContain('Skip to content');
});
