import { expect, test, type Page } from '@playwright/test';
import { expectHitTarget } from './support';

// Case studies come from e2e/fixtures/projects.json, through the stand-in
// API: "Fixture Storefront" (newest) and "Fixture Dashboard".

test.use({ reducedMotion: 'reduce' });

const assistant = (page: Page) => page.locator('[role="dialog"][aria-labelledby="assistant-title"]');
const live = (page: Page) => page.getByRole('region', { name: 'Products you can use now.' });
const caseStudies = (page: Page) => page.getByRole('region', { name: 'Decisions, trade-offs and results.' });

test('the work page has one h1 and its sections in order', async ({ page }) => {
  await page.goto('/projects');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Work');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Products you can use now.',
    'Decisions, trade-offs and results.',
    'Have an idea worth building?',
  ]);
});

test('"Ask my AI about my work" opens the assistant', async ({ page, isMobile }) => {
  await page.goto('/projects');
  const ask = page.getByRole('region', { name: 'Work', exact: true }).getByRole('button', { name: 'Ask my AI about my work' });
  await expect(ask).toBeInViewport({ ratio: 1 });
  await expectHitTarget(ask);
  await (isMobile ? ask.tap() : ask.click());
  await expect(assistant(page)).toBeVisible();
  await expect(assistant(page).getByRole('button', { name: 'Ask a question' })).toHaveAttribute('aria-pressed', 'true');
});

test.describe('live products', () => {
  test('lists both products, each with its screenshot and stack', async ({ page }) => {
    await page.goto('/projects');
    const items = live(page).getByRole('listitem');
    await expect(items).toHaveCount(2);
    await expect(items.getByRole('heading', { level: 3 })).toHaveText(['01. Creator Dashboard', '02. AI knowledge assistant']);
    for (const item of await items.all()) {
      const image = item.getByRole('img');
      await expect(image).toHaveAttribute('alt', /\S/);
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
      await expect(item.getByRole('definition')).toContainText('Next.js');
    }
  });

  test('"Explore the dashboard" opens the SaaS page', async ({ page, isMobile }) => {
    await page.goto('/projects');
    const explore = live(page).getByRole('link', { name: 'Explore the dashboard' });
    await explore.scrollIntoViewIfNeeded();
    await expectHitTarget(explore);
    await (isMobile ? explore.tap() : explore.click());
    await expect(page).toHaveURL(/\/saas$/);
  });

  test('"Try the assistant" opens the assistant', async ({ page, isMobile }) => {
    await page.goto('/projects');
    const tryIt = live(page).getByRole('button', { name: 'Try the assistant' });
    await tryIt.scrollIntoViewIfNeeded();
    await expectHitTarget(tryIt);
    await (isMobile ? tryIt.tap() : tryIt.click());
    await expect(assistant(page).getByRole('heading', { name: 'Portfolio assistant' })).toBeVisible();
  });
});

test.describe('case studies', () => {
  test('lists the published case studies, newest first, numbered', async ({ page }) => {
    await page.goto('/projects');
    const items = caseStudies(page).getByRole('listitem');
    await expect(items).toHaveCount(2);
    await expect(items.getByRole('heading', { level: 3 })).toHaveText(['Fixture Storefront', 'Fixture Dashboard']);
    await expect(items.nth(1)).toContainText('02 /');
  });

  test('a card opens its case study, and its external links stay separate', async ({ page, isMobile }) => {
    await page.goto('/projects');
    const card = caseStudies(page).getByRole('listitem').first();
    const source = card.getByRole('link', { name: /^Source for Fixture Storefront/ });
    await expect(source).toHaveAttribute('target', '_blank');
    await expect(source).toHaveAttribute('rel', 'noopener noreferrer');

    const title = card.getByRole('link', { name: 'Fixture Storefront', exact: true });
    await title.scrollIntoViewIfNeeded();
    await expectHitTarget(title);
    await (isMobile ? title.tap() : title.click());
    await expect(page).toHaveURL(/\/projects\/fixture-storefront$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fixture Storefront');
  });
});
