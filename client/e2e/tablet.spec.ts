import { devices, expect, test, type Page } from '@playwright/test';
import { expectHitTarget } from './support';

// Tablets: touch, no hover, between the phone and desktop layouts. The
// profiles are set here, so the file runs once, under the desktop project.
// Chromium profiles only (WebKit is not installed); defaultBrowserType is a
// per-project option, so it is left out.
function tablet(name: string) {
  const profile: Partial<(typeof devices)[string]> = { ...devices[name] };
  delete profile.defaultBrowserType;
  return profile;
}
const IPAD_MINI = tablet('iPad Mini');
const TAB_LANDSCAPE = tablet('Galaxy Tab S4 landscape');

const assistant = (page: Page) => page.locator('[role="dialog"][aria-labelledby="assistant-title"]');

for (const [name, profile] of [
  ['iPad Mini portrait', IPAD_MINI],
  ['Galaxy Tab S4 landscape', TAB_LANDSCAPE],
] as const) {
  test.describe(name, () => {
    test.use({ ...profile, reducedMotion: 'reduce' });
    test.beforeEach(({}, info) => {
      test.skip(info.project.name !== 'desktop', 'profiles set in this file');
    });

    test('a tap on any "Talk to my AI" answers at once, then the assistant is ready to use', async ({ page }) => {
      await page.goto('/');
      expect(await page.evaluate(() => matchMedia('(hover: none)').matches)).toBe(true);
      for (const button of [
        page.locator('#assistant-entry'),
        page.getByRole('button', { name: 'Talk to my AI assistant' }),
        page.getByRole('button', { name: 'Plan your project with my AI' }),
      ]) {
        await button.scrollIntoViewIfNeeded();
        await expectHitTarget(button);
        await button.tap();
        // The panel, or its shell while the code loads: either way a dialog at once.
        await expect(page.getByRole('dialog').getByRole('heading', { name: 'Portfolio assistant' })).toBeVisible({ timeout: 1000 });
        // Focus is where the visitor acts next: the message box, or the planner's question.
        await expect.poll(() => page.evaluate(() => document.activeElement?.closest('[aria-labelledby="assistant-title"]') != null)).toBe(true);
        await assistant(page).getByRole('button', { name: 'Close assistant' }).tap();
        await expect(assistant(page)).toBeHidden();
      }
    });

    test('a tapped call to action does not stay lit as if hovered', async ({ page }) => {
      await page.goto('/');
      const pill = page.getByRole('button', { name: 'Talk to my AI assistant' });
      const before = await pill.evaluate((el) => getComputedStyle(el).boxShadow);
      await pill.tap();
      await assistant(page).getByRole('button', { name: 'Close assistant' }).tap();
      await expect(assistant(page)).toBeHidden();
      await expect.poll(() => pill.evaluate((el) => getComputedStyle(el).boxShadow)).toBe(before);
    });

    test('the project cards and the work index open with a tap', async ({ page }) => {
      await page.goto('/');
      const card = page.locator('#work li').first().getByRole('link').first();
      await card.scrollIntoViewIfNeeded();
      await card.tap();
      await expect(page).toHaveURL(/\/saas$/);
      await page.goto('/');
      await page.getByRole('link', { name: 'Explore my work' }).tap();
      await expect(page).toHaveURL(/\/projects$/);
    });

    test('a tap on a chart point shows its readout, a tap elsewhere hides it', async ({ page }) => {
      await page.goto('/saas');
      const slot = page.locator('#demo [data-slot]').nth(2);
      const tip = slot.locator('.chart-tip');
      await slot.scrollIntoViewIfNeeded();
      const box = (await slot.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height - 6);
      await expect(tip).toBeVisible();
      await page.getByRole('heading', { level: 1 }).tap();
      await expect(slot).not.toHaveAttribute('data-active', '');
    });
  });
}
