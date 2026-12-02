import { expect, test } from '@playwright/test';
import { expectHitTarget } from './support';

const STATEMENT = 'Full-stack and AI engineer. Trained as a civil engineer.';

test('home page renders its one h1', async ({ page }) => {
  await page.goto('/');
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText(STATEMENT);
});

// The hero's own starting points are the products running on the site.
test.describe('the hero leads to the live products', () => {
  test('the first product is on the first screen', async ({ page }) => {
    await page.goto('/');
    const hero = page.getByRole('region', { name: STATEMENT });
    await expect(hero.getByRole('heading', { name: 'Running on this site' })).toBeVisible();
    await expect(hero.getByRole('link', { name: /^Creator Dashboard/ })).toBeInViewport({ ratio: 1 });
  });

  test('each row is announced as words: name, description, action', async ({ page }) => {
    await page.goto('/');
    const hero = page.getByRole('region', { name: STATEMENT });
    await expect(
      hero.getByRole('link', {
        name: 'Creator Dashboard A subscription SaaS: sign-up, Stripe billing and a live data dashboard. Try it',
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      hero.getByRole('button', {
        name: 'AI knowledge assistant Answers questions about my work from my own notes, and shows its sources. Ask it',
        exact: true,
      }),
    ).toBeVisible();
  });

  test('"Creator Dashboard" opens the SaaS page', async ({ page, isMobile }) => {
    await page.goto('/');
    const dashboard = page.getByRole('region', { name: STATEMENT }).getByRole('link', { name: /^Creator Dashboard/ });
    await expectHitTarget(dashboard);
    await (isMobile ? dashboard.tap() : dashboard.click());
    await expect(page).toHaveURL(/\/saas$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/One dashboard/);
  });

  test('"AI knowledge assistant" opens the assistant', async ({ page, isMobile }) => {
    await page.goto('/');
    const ask = page.getByRole('region', { name: STATEMENT }).getByRole('button', { name: /^AI knowledge assistant/ });
    await expectHitTarget(ask);
    await (isMobile ? ask.tap() : ask.click());
    const dialog = page.locator('[role="dialog"][aria-labelledby="assistant-title"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Portfolio assistant' })).toBeVisible();
  });

  test('"All work" opens the work index', async ({ page, isMobile }) => {
    await page.goto('/');
    const all = page.getByRole('region', { name: STATEMENT }).getByRole('link', { name: 'All work', exact: true });
    await (isMobile ? all.tap() : all.click());
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Work');
  });
});
