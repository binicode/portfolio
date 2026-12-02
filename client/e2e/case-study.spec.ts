import { expect, test, type Page } from '@playwright/test';
import { expectHitTarget } from './support';

// Case studies come from e2e/fixtures/projects.json, through the stand-in
// API: "Fixture Storefront" (newest, with links) and "Fixture Dashboard".

test.use({ reducedMotion: 'reduce' });

const assistant = (page: Page) => page.locator('[role="dialog"][aria-labelledby="assistant-title"]');
const message = (page: Page) => assistant(page).getByLabel('Message', { exact: true });
const header = (page: Page) => page.locator('article > header');

test('a case study shows its title, write-up and architecture', async ({ page }) => {
  await page.goto('/projects/fixture-storefront');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fixture Storefront');
  await expect(header(page)).toContainText('Case study / 2026');
  await expect(page.locator('.case-study').getByRole('heading', { level: 2 })).toHaveText(['Problem', 'Approach', 'Outcome']);
  await expect(page.locator('.case-study').getByRole('listitem')).toHaveCount(2);
  await expect(header(page).getByRole('figure')).toContainText('Next.js');
});

test('"All work" returns to the work index', async ({ page, isMobile }) => {
  await page.goto('/projects/fixture-storefront');
  const back = page.getByRole('link', { name: 'All work' });
  await expectHitTarget(back);
  await (isMobile ? back.tap() : back.click());
  await expect(page).toHaveURL(/\/projects$/);
});

test('"Ask my AI how it was built" puts the question in the message box', async ({ page, isMobile }) => {
  await page.goto('/projects/fixture-storefront');
  const ask = header(page).getByRole('button', { name: 'Ask my AI how it was built' });
  await expect(ask).toBeInViewport({ ratio: 1 });
  await expectHitTarget(ask);
  await (isMobile ? ask.tap() : ask.click());
  await expect(message(page)).toHaveValue('How was Fixture Storefront built?');
});

test('the external links open in a new tab, safely', async ({ page }) => {
  await page.goto('/projects/fixture-storefront');
  for (const name of [/^Live site/, /^Source code/]) {
    const link = header(page).getByRole('link', { name });
    await expect(link).toHaveAttribute('href', /^https:\/\//);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  }
});

test('"Plan a similar project" opens the planner with the project type chosen', async ({ page, isMobile }) => {
  await page.goto('/projects/fixture-dashboard');
  const plan = page.getByRole('button', { name: 'Plan a similar project' });
  await plan.scrollIntoViewIfNeeded();
  await expectHitTarget(plan);
  await (isMobile ? plan.tap() : plan.click());
  const dialog = assistant(page);
  await expect(dialog.getByRole('button', { name: 'Plan a project' })).toHaveAttribute('aria-pressed', 'true');
  // The fixture's stack includes Stripe, so the type is a SaaS product.
  await expect(dialog.getByRole('group').first().getByRole('button', { pressed: true })).toHaveCount(1);
});

test('"Next case study" moves through the case studies', async ({ page, isMobile }) => {
  await page.goto('/projects/fixture-storefront');
  const next = page.getByRole('navigation', { name: 'Next case study' }).getByRole('link');
  await expect(next).toContainText('Fixture Dashboard');
  await next.scrollIntoViewIfNeeded();
  await expectHitTarget(next);
  await (isMobile ? next.tap() : next.click());
  await expect(page).toHaveURL(/\/projects\/fixture-dashboard$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fixture Dashboard');
});
