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

test('the demo says it runs in Stripe test mode, on the page and at sign-up', async ({ page }) => {
  await page.goto('/saas');
  const note = hero(page).getByRole('note');
  await expect(note).toContainText("Stripe's test mode (livemode: false): no real money is charged.");
  await expect(note).toContainText('not a real card or sensitive personal data');

  await page.goto('/saas/signup');
  const main = page.getByRole('main');
  await expect(main.getByRole('note')).toContainText('no real money is charged');
  await expect(main.getByRole('note')).toContainText('Please don\'t enter sensitive personal data.');
  await expect(main.getByRole('link', { name: 'terms', exact: true })).toHaveAttribute('href', '/terms');
  await expect(main.getByRole('link', { name: 'privacy notice' })).toHaveAttribute('href', '/privacy#section-creator-dashboard-accounts');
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

// WCAG 1.4.13: a hovered point's readout covers the chart's heading, so the
// pointer can move onto it without it closing, and Escape closes it.
test('a chart readout on hover stays under the pointer and closes with Escape', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mouse hover');
  await page.goto('/saas');
  const slot = hero(page).locator('#demo [data-slot]').nth(2);
  const tip = slot.locator('.chart-tip');
  await slot.scrollIntoViewIfNeeded();
  const box = (await slot.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height - 4);
  await expect(tip).toBeVisible();

  // Straight up onto the readout (it starts above its point), then across it.
  const tipBox = (await tip.boundingBox())!;
  const x = Math.max(tipBox.x + 4, Math.min(box.x + box.width / 2, tipBox.x + tipBox.width - 4));
  await page.mouse.move(x, tipBox.y + tipBox.height / 2, { steps: 10 });
  await page.mouse.move(tipBox.x + tipBox.width - 6, tipBox.y + tipBox.height / 2, { steps: 5 });
  await expect(tip).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(tip).toBeHidden();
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
