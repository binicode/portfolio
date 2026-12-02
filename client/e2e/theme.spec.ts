import { expect, test, type Page } from '@playwright/test';
import { collectPageErrors } from './support';

// The theme follows the device until the visitor overrides it with the
// header switch; the override is stored and applied before the first paint
// (lib/theme.ts, components/site/ThemeSwitch.tsx).
const PAPER = 'rgb(255, 255, 255)';
const ASPHALT = 'rgb(17, 18, 20)';

const pageColour = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const switchIn = (page: Page) => page.getByRole('banner').getByRole('button', { name: 'Dark theme' });

test('follows the device: light', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  expect(await pageColour(page)).toBe(PAPER);
  await expect(switchIn(page)).toHaveAttribute('aria-pressed', 'false');
});

test('follows the device: dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  expect(await pageColour(page)).toBe(ASPHALT);
  await expect(switchIn(page)).toHaveAttribute('aria-pressed', 'true');
});

test('the switch overrides the device, is remembered, and can hand back to the device', async ({ page, isMobile }) => {
  const errors = collectPageErrors(page);
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const toggle = switchIn(page);

  await (isMobile ? toggle.tap() : toggle.click());
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(await pageColour(page)).toBe(ASPHALT);
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('dark');

  // Remembered: the next page view is dark from the first paint, and React
  // accepts the attribute the inline script set.
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');
  expect(await pageColour(page)).toBe(ASPHALT);
  await expect(switchIn(page)).toHaveAttribute('aria-pressed', 'true');

  // Picking the device's own setting clears the override.
  await (isMobile ? switchIn(page).tap() : switchIn(page).click());
  await expect(switchIn(page)).toHaveAttribute('aria-pressed', 'false');
  expect(await pageColour(page)).toBe(PAPER);
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.hasAttribute('data-theme'))).toBe(false);

  expect(errors).toEqual([]);
});

test('an unknown stored value is ignored', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.addInitScript(() => localStorage.setItem('theme', '"><img src=x>'));
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.hasAttribute('data-theme'))).toBe(false);
  expect(await pageColour(page)).toBe(PAPER);
});
