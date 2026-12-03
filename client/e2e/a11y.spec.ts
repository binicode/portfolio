import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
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

// WCAG 1.4.12: with the criterion's text spacing (line height 1.5, letter
// 0.12em, word 0.16em, paragraph 2em) no text may be cut off. A box that
// hides its overflow must still hold all of its text, and the page must not
// scroll sideways. Visually hidden text (1px boxes) and scroll areas are
// left out. Run at the narrowest phone width and on a desktop.
const SPACING = `*:not(svg *){line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}`;

async function textCutUnderSpacing(page: Page): Promise<string[]> {
  await page.addStyleTag({ content: SPACING });
  return page.evaluate(() => {
    const cut: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      const style = getComputedStyle(el);
      const hides = /hidden|clip/.test(`${style.overflowX} ${style.overflowY}`);
      if (!hides || /auto|scroll/.test(`${style.overflowX} ${style.overflowY}`) || !el.textContent?.trim()) continue;
      const box = el.getBoundingClientRect();
      if (box.width <= 1 || box.height <= 1) continue;
      if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) {
        cut.push(`${el.tagName} "${el.textContent.trim().slice(0, 40)}" ${el.clientWidth}x${el.clientHeight} < ${el.scrollWidth}x${el.scrollHeight}`);
      }
    }
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) cut.push('the page scrolls sideways');
    return cut;
  });
}

test('text spacing (WCAG 1.4.12) cuts no text: public pages, the dashboard and the admin', async ({ page, isMobile }) => {
  test.skip(isMobile, 'sets its own viewport sizes');
  test.slow();
  const api = `http://localhost:${process.env.E2E_API_PORT ?? 4100}`;
  const email = `spacing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  const password = 'fixture-password-1';
  await page.request.post(`${api}/api/saas/auth/register`, { data: { email, password } });
  const link = await page.request.get(`${api}/__test/last-link?email=${encodeURIComponent(email)}&kind=verify`);
  const { token } = (await link.json()) as { token: string };
  expect((await page.request.post(`${api}/api/saas/auth/verify-email`, { data: { token, password } })).ok()).toBe(true);

  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('fixture-admin-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);

  const paths = ['/', '/projects', '/projects/fixture-storefront', '/saas', '/saas/login', '/privacy', '/saas/dashboard', '/saas/dashboard/settings', '/dashboard', '/dashboard/inquiries'];
  const found: string[] = [];
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of paths) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      found.push(...(await textCutUnderSpacing(page)).map((cut) => `${width}px ${path}: ${cut}`));
    }
  }
  expect(found).toEqual([]);
});
