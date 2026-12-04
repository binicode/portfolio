import { expect, test, type Page } from '@playwright/test';

// Every password field has a show/hide toggle. The sixth, in Creator
// Dashboard settings (delete account), uses the same component and is
// checked in journeys.spec.ts with a signed-in account.
const FIELDS: Array<[path: string, label: string]> = [
  ['/saas/signup', 'Password'],
  ['/saas/login', 'Password'],
  ['/saas/verify-email', 'Password'],
  ['/saas/reset-password', 'New password'],
  ['/login', 'Password'],
];

const toggleFor = (page: Page) => page.getByRole('button', { name: 'Show password' });

for (const [path, label] of FIELDS) {
  test(`${path}: the password can be shown and hidden again`, async ({ page, isMobile }) => {
    await page.goto(path);
    const field = page.getByLabel(label, { exact: true });
    const toggle = toggleFor(page);
    await field.fill('fixture-secret-1');
    await expect(field).toHaveAttribute('type', 'password');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(toggle).toHaveAttribute('aria-controls', (await field.getAttribute('id'))!);

    await (isMobile ? toggle.tap() : toggle.click());
    await expect(field).toHaveAttribute('type', 'text');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(field).toHaveValue('fixture-secret-1');
    // Nothing the keyboard or a spelling service would change or read.
    await expect(field).toHaveAttribute('spellcheck', 'false');
    await expect(field).toHaveAttribute('autocapitalize', 'none');

    await (isMobile ? toggle.tap() : toggle.click());
    await expect(field).toHaveAttribute('type', 'password');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  });
}

test('a shown password is hidden again when the form is sent', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('someone@example.com');
  const field = page.getByLabel('Password', { exact: true });
  await field.fill('not-the-password');
  await toggleFor(page).click();
  await expect(field).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: /sign in|log in/i }).click();
  await expect(page.getByText('Invalid email or password')).toBeVisible();
  await expect(field).toHaveAttribute('type', 'password');
});

test('the toggle is reachable by keyboard, after the field', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard journey');
  await page.goto('/saas/login');
  await page.getByLabel('Password', { exact: true }).focus();
  await page.keyboard.press('Tab');
  await expect(toggleFor(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'text');
});
