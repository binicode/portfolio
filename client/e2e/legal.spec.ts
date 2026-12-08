import { expect, test } from '@playwright/test';

// The privacy and terms pages (LegalPage), and the not-found page's ways
// out. The wording itself is checked against the code in the pages' sources.
test.use({ reducedMotion: 'reduce' });

test('privacy: its sections in order, each one linkable', async ({ page }) => {
  await page.goto('/privacy');
  // The page's own sections; the footer's contact section has an h2 too.
  await expect(page.getByRole('article').getByRole('heading', { level: 2 })).toHaveText([
    'In short',
    'The assistant',
    'The project planner',
    'Creator Dashboard accounts',
    'Cookies and local storage',
    'Logs and hosting',
    'Your rights',
  ]);
  // Requests go to the public contact address, or to LinkedIn without one.
  await expect(page.getByRole('region', { name: 'Your rights' }).getByRole('link')).toHaveAttribute('href', /^(mailto:|https:\/\/linkedin\.com\/)/);
  await expect(page.getByRole('region', { name: 'Cookies and local storage' })).toContainText('up to 7 days');
  // The plain-language summary: what, why, how it is protected, how long, what not to share, how to ask.
  const summary = page.getByRole('region', { name: 'In short' });
  for (const lead of ['What is collected:', 'Why:', 'How it is protected:', 'How long:', "Please don't share", 'Your say:']) {
    await expect(summary.getByText(lead, { exact: true })).toBeVisible();
  }
  await expect(summary.getByRole('link')).toHaveAttribute('href', /^(mailto:|https:\/\/linkedin\.com\/)/);

  // A link to one part lands on its heading, clear of the sticky header.
  await page.goto('/privacy#section-cookies-and-local-storage');
  const heading = page.getByRole('heading', { level: 2, name: 'Cookies and local storage' });
  await expect(heading).toBeInViewport();
  const headerBottom = await page.getByRole('banner').evaluate((el) => el.getBoundingClientRect().bottom);
  expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(headerBottom);
});

test('terms: its sections in order, and the link to the privacy page', async ({ page, isMobile }) => {
  await page.goto('/terms');
  // The page's own sections; the footer's contact section has an h2 too.
  await expect(page.getByRole('article').getByRole('heading', { level: 2 })).toHaveText([
    'The service',
    'Your account',
    'The subscription',
    'Cancelling',
    'Ending and changes',
    'Liability',
    'Governing law',
    'Questions',
  ]);
  await expect(page.getByRole('region', { name: 'The subscription' })).toContainText('livemode: false');
  await expect(page.getByRole('region', { name: 'The subscription' })).toContainText('no real money is charged');
  const privacy = page.getByRole('main').getByRole('link', { name: 'privacy page' });
  await (isMobile ? privacy.tap() : privacy.click());
  await expect(page).toHaveURL(/\/privacy$/);
});

// What a crawler reads without running scripts: the status, the title and
// noindex. An unmatched URL also has its content in the HTML; a project
// that doesn't exist gets Next.js's empty error shell, drawn by JavaScript
// (notFound() from a page, Next 16.4), so only its head is checked here.
test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const path of ['/no-such-page', '/projects/no-such-project']) {
    test(`${path} answers 404, titled and noindex`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response!.status()).toBe(404);
      await expect(page).toHaveTitle('Page not found | Biniyam Abera');
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
      if (path === '/no-such-page') {
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page doesn’t exist.');
      }
    });
  }
});

test('the not-found page offers the home page and the work', async ({ page, isMobile }) => {
  await page.goto('/no-such-page');
  const main = page.getByRole('main');
  await expect(main.getByText('404')).toBeVisible();
  const work = main.getByRole('link', { name: 'See my work' });
  await (isMobile ? work.tap() : work.click());
  await expect(page).toHaveURL(/\/projects$/);

  await page.goto('/no-such-page');
  const home = page.getByRole('main').getByRole('link', { name: 'Go to the home page' });
  await (isMobile ? home.tap() : home.click());
  await expect(page).toHaveURL(/\/$/);
});
