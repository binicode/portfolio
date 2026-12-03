import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { expectHitTarget } from './support';

// The portfolio admin, against the fixture API (e2e/mock-api/server.mjs):
// its fixture account, the two published projects and a draft, and two
// inquiries (one new). Project writes are out of the mock's scope.
test.use({ reducedMotion: 'reduce' });

async function signIn(page: Page) {
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('fixture-admin-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test('signed out, the admin sends you to sign in; a wrong password is refused', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Admin sign in');

  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Invalid email or password')).toBeVisible();
});

test('projects: every project with its state, each opening its edit page', async ({ page, isMobile }) => {
  await signIn(page);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Projects');
  const nav = page.getByRole('navigation', { name: 'Admin' });
  await expect(nav.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');

  const rows = page.getByRole('main').getByRole('listitem');
  await expect(rows).toHaveCount(3);
  await expect(rows.filter({ hasText: 'Fixture Draft' })).toContainText('Draft');
  await expect(rows.filter({ hasText: 'Fixture Storefront' })).toContainText('Published');

  const edit = page.getByRole('link', { name: 'Edit Fixture Storefront' });
  await expectHitTarget(edit);
  await (isMobile ? edit.tap() : edit.click());
  await expect(page).toHaveURL(/\/dashboard\/projects\/000000000000000000000001\/edit$/);
  await expect(page.getByLabel('Title')).toHaveValue('Fixture Storefront');
  // Deleting sits apart from the form, in its own section.
  await expect(page.getByRole('region', { name: 'Delete project' }).getByRole('button', { name: 'Delete project' })).toBeVisible();
});

test('inquiries: the count, the brief, and marking read and unread', async ({ page, isMobile }) => {
  // It changes the shared fixture, then restores it: one browser only.
  test.skip(isMobile, 'writes to the shared fixture API');
  await signIn(page);
  const nav = page.getByRole('navigation', { name: 'Admin' });
  await expect(nav.getByRole('link', { name: 'Inquiries 1 new' })).toBeVisible();
  await nav.getByRole('link', { name: /Inquiries/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Inquiries');

  const first = page.getByRole('main').getByRole('listitem').filter({ hasText: 'Fixture Visitor' });
  await expect(first).toContainText('New');
  await expect(first.getByRole('link', { name: 'visitor@example.com' })).toHaveAttribute('href', 'mailto:visitor@example.com');

  // Each row's buttons name their inquiry, so a list of buttons tells them apart.
  await expect(page.getByRole('button', { name: 'Delete the inquiry from Fixture Visitor' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Delete the inquiry from Second Fixture' })).toBeVisible();

  await first.getByText('Brief and answers').click();
  await expect(first.getByText('A test enquiry from the end-to-end suite.')).toBeVisible();
  // The sender heads the inquiry (h2 under the page's h1); the brief's headings sit under it.
  await expect(first.getByRole('heading', { level: 2 })).toContainText('Fixture Visitor');
  await expect(first.getByRole('heading', { level: 3 }).first()).toBeVisible();
  await expect(first.getByRole('heading', { level: 4 })).toHaveCount(0);

  await first.getByRole('button', { name: 'Mark read' }).click();
  await expect(first.getByRole('button', { name: 'Mark unread' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Inquiries', exact: true })).toBeVisible();

  await first.getByRole('button', { name: 'Mark unread' }).click();
  await expect(nav.getByRole('link', { name: 'Inquiries 1 new' })).toBeVisible();
});

test('log out returns to sign in, and the admin stays closed', async ({ page, isMobile }) => {
  await signIn(page);
  const logOut = page.getByRole('button', { name: 'Log out' });
  await (isMobile ? logOut.tap() : logOut.click());
  await expect(page).toHaveURL(/\/login$/);
  await page.goto('/dashboard/inquiries');
  await expect(page).toHaveURL(/\/login$/);
});

test('axe: admin sign-in and the signed-in pages', async ({ page }) => {
  const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
  const blocking = async (label: string) => {
    await page.waitForLoadState('networkidle');
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    return violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${label}: ${v.id}`);
  };

  await page.goto('/login');
  const found = await blocking('/login');
  await signIn(page);
  for (const path of ['/dashboard', '/dashboard/inquiries', '/dashboard/projects/new', '/dashboard/projects/000000000000000000000001/edit']) {
    await page.goto(path);
    found.push(...(await blocking(path)));
  }
  expect(found).toEqual([]);
});
