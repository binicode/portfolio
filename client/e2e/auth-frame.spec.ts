import { expect, test } from '@playwright/test';
import { expectHitTarget } from './support';

// The frame around the Creator Dashboard's sign-in screens (AuthShell). The
// sign-up, log-in, confirmation and reset journeys themselves are in
// journeys.spec.ts.

for (const path of ['/saas/login', '/saas/signup', '/saas/forgot-password']) {
  test(`${path}: "Product overview" returns to the product, the monogram to the home page`, async ({ page, isMobile }) => {
    await page.goto(path);
    const back = page.getByRole('banner').getByRole('link', { name: 'Product overview' });
    await expectHitTarget(back);
    await (isMobile ? back.tap() : back.click());
    await expect(page).toHaveURL(/\/saas$/);

    await page.goto(path);
    await page.getByRole('banner').getByRole('link', { name: 'Biniyam Abera' }).click();
    await expect(page).toHaveURL(/\/$/);
  });
}

test('the product panel shows beside the form from 1024px, and not on phones', async ({ page, isMobile }) => {
  await page.goto('/saas/signup');
  const panel = page.getByRole('complementary');
  if (isMobile) {
    await expect(panel).toBeHidden();
  } else {
    await expect(panel).toBeVisible();
    await expect(panel).toContainText('Your reach, in one dashboard.');
    await expect(panel.getByRole('listitem')).toHaveText([
      'GitHub stars and followers',
      'YouTube subscribers and views',
      'Hacker News mentions',
    ]);
  }
  // On every width, the form is the first thing after the header.
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
});
