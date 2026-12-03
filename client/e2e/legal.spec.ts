import { expect, test } from '@playwright/test';

// The privacy and terms pages (LegalPage), and the not-found page's ways
// out. The wording itself is checked against the code in the pages' sources.
test.use({ reducedMotion: 'reduce' });

test('privacy: its sections in order, each one linkable', async ({ page }) => {
  await page.goto('/privacy');
  // The page's own sections; the footer's contact section has an h2 too.
  await expect(page.getByRole('article').getByRole('heading', { level: 2 })).toHaveText([
    'The assistant',
    'The project planner',
    'Creator Dashboard accounts',
    'Cookies and local storage',
    'Logs and hosting',
    'Your choices',
  ]);
  await expect(page.getByRole('region', { name: 'Cookies and local storage' })).toContainText('up to 7 days');

  // A link to one part lands on its heading, clear of the sticky header.
  await page.goto('/privacy#cookies-and-local-storage');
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
    'Subscription and payment',
    'Ending and changes',
    'Questions',
  ]);
  const privacy = page.getByRole('main').getByRole('link', { name: 'privacy page' });
  await (isMobile ? privacy.tap() : privacy.click());
  await expect(page).toHaveURL(/\/privacy$/);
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
