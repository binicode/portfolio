import { expect, test, type Page } from '@playwright/test';
import { expectHitTarget } from './support';

// The Creator Dashboard's landing page: its demo runs on the sample data in
// src/components/saas/sample-stats.ts, not on the API.

test.use({ reducedMotion: 'reduce' });

const assistant = (page: Page) => page.locator('[role="dialog"][aria-labelledby="assistant-title"]');
const hero = (page: Page) => page.getByRole('region', { name: /Stars, subscribers, mentions/ });

test('the page names the product in its h1 and keeps its sections in order', async ({ page }) => {
  await page.goto('/saas');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Creator Dashboard Stars, subscribers, mentions. One dashboard.',
  );
  // The demo is the real dashboard, with its own h2s; these are the page's.
  await expect(page.locator('h2:not(#demo h2)')).toHaveText([
    'How it works',
    'Built the way yours should be.',
    'Try it with your accounts.',
    'Want a SaaS like this?',
    'Have an idea worth building?',
  ]);
  await expect(page.getByRole('region', { name: 'How it works' }).getByRole('heading', { level: 3 })).toHaveText([
    'Sign up',
    'Subscribe',
    'Connect',
    'Read',
  ]);
});

test('"Create an account" and "Log in" lead to their pages', async ({ page, isMobile }) => {
  await page.goto('/saas');
  const create = hero(page).getByRole('link', { name: 'Create an account' });
  await expect(create).toBeInViewport({ ratio: 1 });
  await expectHitTarget(create);
  await (isMobile ? create.tap() : create.click());
  await expect(page).toHaveURL(/\/saas\/signup$/);

  await page.goto('/saas');
  const login = hero(page).getByRole('link', { name: 'Log in' });
  await (isMobile ? login.tap() : login.click());
  await expect(page).toHaveURL(/\/saas\/login$/);
});

test('the demo shows the dashboard on sample data, and its charts read out by keyboard', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard journey');
  await page.goto('/saas');
  const demo = hero(page).locator('#demo');
  await expect(demo).toContainText('Sample data');
  await expect(demo).toContainText('3,917');
  const chart = demo.locator('[aria-roledescription="chart"]').first();
  await chart.focus();
  await page.keyboard.press('End');
  await expect(chart.locator('[aria-live="polite"]')).not.toBeEmpty();
});

test('"Plan a similar product" opens the planner with a SaaS chosen', async ({ page, isMobile }) => {
  await page.goto('/saas');
  const plan = page.getByRole('button', { name: 'Plan a similar product' });
  await plan.scrollIntoViewIfNeeded();
  await expectHitTarget(plan);
  await (isMobile ? plan.tap() : plan.click());
  const dialog = assistant(page);
  await expect(dialog.getByRole('button', { name: 'Plan a project' })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.getByRole('group').first().getByRole('button', { pressed: true })).toHaveCount(1);
});
