import { expect, test, type Page } from '@playwright/test';
import { answerUntilBrief } from './support';

// Netlify's Free plan shows a "Powered by Netlify" badge on every page of the
// hosted site and doesn't let it be turned off: a 201×64px frame fixed to the
// bottom right corner, above everything else, that takes the pointer over its
// whole box (measured on the staging site, 2026-12-03). Nothing a visitor
// needs may sit under it: not at the end of any page, and not in the open
// assistant panel. The local build has no badge, so a stand-in of the same
// size and place is added to each page.
const BADGE = { width: 201, height: 64 };
const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 390, height: 664 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];
const PATHS = [
  '/',
  '/projects',
  '/projects/fixture-storefront',
  '/saas',
  '/saas/signup',
  '/saas/login',
  '/privacy',
  '/terms',
  '/no-such-page',
  '/saas/dashboard',
  '/saas/dashboard/settings',
  '/login',
  '/dashboard',
  '/dashboard/inquiries',
];

async function placeBadge(page: Page): Promise<void> {
  await page.evaluate(({ width, height }) => {
    const badge = document.createElement('div');
    badge.id = 'badge-stand-in';
    badge.style.cssText = `position:fixed;right:0;bottom:0;width:${width}px;height:${height}px;z-index:2147483645`;
    document.body.append(badge);
  }, BADGE);
}

/**
 * Controls and text that show under the badge, inside `scope`. A box is cut
 * to what its scrolling or clipping ancestors show, and visually hidden text
 * is left out.
 */
async function underBadge(page: Page, scope = 'body'): Promise<string[]> {
  return page.evaluate((selector) => {
    const badge = document.getElementById('badge-stand-in')!.getBoundingClientRect();
    const shown = (element: Element, box: DOMRect) => {
      let { left, top, right, bottom } = box;
      for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
        const style = getComputedStyle(node);
        if (`${style.overflowX}${style.overflowY}` === 'visiblevisible') continue;
        const clip = node.getBoundingClientRect();
        left = Math.max(left, clip.left);
        top = Math.max(top, clip.top);
        right = Math.min(right, clip.right);
        bottom = Math.min(bottom, clip.bottom);
      }
      return right - left > 1 && bottom - top > 1 && right > badge.left && left < badge.right && bottom > badge.top && top < badge.bottom;
    };
    const visible = (element: Element) =>
      element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !element.closest('.sr-only, #badge-stand-in');
    const root = document.querySelector(selector)!;
    const found: string[] = [];

    for (const element of root.querySelectorAll('a[href], button, input, textarea, select, summary, [tabindex]:not([tabindex="-1"])')) {
      if (visible(element) && shown(element, element.getBoundingClientRect())) {
        const name = element.getAttribute('aria-label') ?? element.textContent ?? element.getAttribute('name') ?? '';
        found.push(`<${element.tagName.toLowerCase()}> "${name.trim().slice(0, 40)}"`);
      }
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent?.trim();
      const parent = node.parentElement;
      if (!text || !parent || !visible(parent)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      if ([...range.getClientRects()].some((box) => shown(parent, box))) found.push(`text "${text.slice(0, 40)}"`);
    }
    return found;
  }, scope);
}

async function signIn(page: Page): Promise<void> {
  // A Creator Dashboard account through the fixture API (register, then
  // confirm with the emailed token, which sets the session cookie), and the
  // portfolio admin.
  const api = `http://localhost:${process.env.E2E_API_PORT ?? 4100}`;
  const email = `badge-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
  const password = 'fixture-password-1';
  expect((await page.request.post(`${api}/api/saas/auth/register`, { data: { email, password } })).ok()).toBe(true);
  const link = await page.request.get(`${api}/__test/last-link?email=${encodeURIComponent(email)}&kind=verify`);
  const { token } = (await link.json()) as { token: string };
  expect((await page.request.post(`${api}/api/saas/auth/verify-email`, { data: { token, password } })).ok()).toBe(true);
}

async function signInAdmin(page: Page): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Email').fill('admin@example.com');
  await page.getByLabel('Password').fill('fixture-admin-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

test.use({ reducedMotion: 'reduce' });

for (const viewport of VIEWPORTS) {
  test(`the badge covers nothing at the end of a page, ${viewport.width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'sets its own viewport sizes');
    test.slow();
    await page.setViewportSize(viewport);
    await signIn(page);

    const found: string[] = [];
    for (const path of PATHS) {
      // The admin sign-in page first, signed out; then sign in for the rest.
      if (path === '/dashboard') await signInAdmin(page);
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await placeBadge(page);
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
      found.push(...(await underBadge(page)).map((item) => `${path}: ${item}`));
    }
    expect(found).toEqual([]);
  });

  test(`the badge covers nothing in the open assistant panel, ${viewport.width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile, 'sets its own viewport sizes');
    await page.setViewportSize(viewport);
    const panel = page.locator('#assistant-panel');
    const found: string[] = [];
    const check = async (label: string) => found.push(...(await underBadge(page, '#assistant-panel')).map((item) => `${label}: ${item}`));

    await page.goto('/');
    await placeBadge(page);
    await page.getByRole('banner').getByRole('button', { name: 'Talk to my AI' }).click();
    await expect(panel).toBeVisible();
    await check('chat');

    await panel.getByRole('button', { name: 'What have you shipped?' }).click();
    await expect(panel.getByText('Sources: Fixture notes')).toBeVisible();
    await check('answer');

    await panel.getByRole('button', { name: 'Plan a project' }).click();
    await answerUntilBrief(panel);
    const send = panel.getByRole('button', { name: 'Send brief' });
    await send.scrollIntoViewIfNeeded();
    await check('brief');
    expect(found).toEqual([]);
  });
}
