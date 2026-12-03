import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { answerUntilBrief } from './support';

// axe on the key screens, desktop and phone (the site has one, dark,
// theme). Serious and critical issues fail the test; the full list
// (moderate and minor too) is attached to the report.
// Every colour pair is also checked by construction
// (docs/rebuild/phase-5-design-system.md, Colour roles).
const pages = [
  '/',
  '/projects',
  '/projects/fixture-storefront',
  '/saas',
  '/saas/signup',
  '/saas/login',
  '/saas/forgot-password',
  '/saas/reset-password',
  '/saas/verify-email',
  '/privacy',
  '/terms',
  '/no-such-page',
];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

test.use({ reducedMotion: 'reduce' });

for (const path of pages) {
  test(`axe: ${path}`, async ({ page }, testInfo) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    await testInfo.attach('axe-violations.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' });
    const blocking = results.violations
      .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
      .map(
        (violation) =>
          `${violation.impact}: ${violation.id} (${violation.nodes.length}) ${violation.nodes
            .slice(0, 3)
            .map((node) => node.target.join(' '))
            .join(' | ')}`,
      );
    expect(blocking).toEqual([]);
  });
}

test('axe: the signed-in dashboard (before subscribing) and settings', async ({ page }) => {
  // An account through the fixture API: register, then confirm with the
  // emailed token and the same password, which sets the session cookie.
  const api = `http://localhost:${process.env.E2E_API_PORT ?? 4100}`;
  const email = `axe-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  const password = 'fixture-password-1';
  expect((await page.request.post(`${api}/api/saas/auth/register`, { data: { email, password } })).ok()).toBe(true);
  const link = await page.request.get(`${api}/__test/last-link?email=${encodeURIComponent(email)}&kind=verify`);
  const { token } = (await link.json()) as { token: string };
  expect((await page.request.post(`${api}/api/saas/auth/verify-email`, { data: { token, password } })).ok()).toBe(true);

  for (const path of ['/saas/dashboard', '/saas/dashboard/settings']) {
    await page.goto(path);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(
      results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${path}: ${v.id}`),
    ).toEqual([]);
  }
});

test('the assistant panel passes axe: chat, an answer, a planner question, the brief and its form', async ({ page }) => {
  const panel = page.locator('#assistant-panel');
  const found: string[] = [];
  const check = async (label: string) => {
    const results = await new AxeBuilder({ page }).include('#assistant-panel').withTags(TAGS).analyze();
    found.push(...results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${label}: ${v.id}`));
  };

  await page.goto('/');
  await page.getByRole('banner').getByRole('button', { name: 'Talk to my AI' }).click();
  await expect(panel).toBeVisible();
  await check('chat');

  await panel.getByRole('button', { name: 'What have you shipped?' }).click();
  await expect(panel.getByText('Sources: Fixture notes')).toBeVisible();
  await check('answer');

  await panel.getByRole('button', { name: 'Plan a project' }).click();
  await expect(panel.getByRole('group').last()).toBeVisible();
  await check('planner question');

  await answerUntilBrief(panel);
  await expect(panel.getByRole('button', { name: 'Send brief' })).toBeVisible();
  await check('brief');
  expect(found).toEqual([]);
});
