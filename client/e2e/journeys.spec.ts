import { expect, test, type Page } from '@playwright/test';
import { answerUntilBrief, collectPageErrors } from './support';

// The journeys a visitor takes, against the fixture API
// (e2e/mock-api/server.mjs), with reduced motion on.
test.use({ reducedMotion: 'reduce' });

const assistant = (page: Page) => page.locator('[role="dialog"][aria-labelledby="assistant-title"]');

// The planner opens from the closing contact section, on every page. Returns the button.
async function openPlanner(page: Page, isMobile: boolean) {
  const plan = page
    .getByRole('region', { name: 'Have an idea worth building?' })
    .getByRole('button', { name: 'Plan your project with my AI' });
  await (isMobile ? plan.tap() : plan.click());
  return plan;
}

test.describe('navigation', () => {
  test('desktop: the header reaches every section and marks the current page', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the phone menu has its own test');
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary' });

    // The Creator Dashboard is a project: reached from the home page's
    // selected projects and the work list, not the header.
    await expect(nav.getByRole('link', { name: 'SaaS', exact: true })).toHaveCount(0);

    await nav.getByRole('link', { name: 'Work', exact: true }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Work');
    await expect(nav.getByRole('link', { name: 'Work', exact: true })).toHaveAttribute('aria-current', 'page');

    // Contact jumps to the closing block of the page you are on.
    await nav.getByRole('link', { name: 'Contact', exact: true }).click();
    await expect(page).toHaveURL(/\/projects#contact$/);
    await expect(page.locator('#contact')).toBeInViewport();

    await nav.getByRole('link', { name: 'About', exact: true }).click();
    await expect(page).toHaveURL(/\/#about$/);
    await expect(page.locator('#about')).toBeInViewport();
  });

  test('phone: the menu opens, navigates and closes', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'desktop shows the links inline');
    await page.goto('/');
    const banner = page.getByRole('banner');
    // The name (shortened on screen below 440px, whole for screen readers),
    // the main action and Menu share the bar, each 44px tall.
    await expect(banner.getByRole('link', { name: 'Biniyam Abera', exact: true })).toBeVisible();
    const talk = banner.getByRole('button', { name: 'Talk to my AI' });
    const menuButton = banner.getByRole('button', { name: 'Menu' });
    for (const target of [talk, menuButton]) {
      await expect(target).toBeInViewport({ ratio: 1 });
      expect((await target.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    }

    await menuButton.tap();
    const menu = page.locator('#site-menu');
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Contact' })).toBeVisible();

    await menu.getByRole('link', { name: 'Work' }).tap();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(menu).toBeHidden();
  });

  test('phone: the bar fits a 320px screen', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone widths only');
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const banner = page.getByRole('banner');
    for (const target of [
      banner.getByRole('link', { name: 'Biniyam Abera', exact: true }),
      banner.getByRole('button', { name: 'Talk to my AI' }),
      banner.getByRole('button', { name: 'Menu' }),
    ]) {
      await expect(target).toBeInViewport({ ratio: 1 });
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test('the planner runs from the first question to a brief', async ({ page, isMobile }) => {
  const errors = collectPageErrors(page);
  await page.goto('/');
  const plan = await openPlanner(page, isMobile);

  const dialog = assistant(page);
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Free. 2 minutes. You keep the brief. Tap any answer to change it.')).toBeVisible();

  // Answer every question with its first option until the brief appears.
  await answerUntilBrief(dialog);
  await expect(dialog.getByText('A test project from the end-to-end suite.')).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Copy brief and message me/ })).toBeVisible();

  // Escape closes the panel and returns focus to the button that opened it.
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(plan).toBeFocused();
  expect(errors).toEqual([]);
});

test('the assistant keeps keyboard focus inside while open', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard journey');
  await page.goto('/');
  const talk = page.getByRole('banner').getByRole('button', { name: 'Talk to my AI' });
  await talk.click();
  const dialog = assistant(page);
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((panel) => panel.contains(document.activeElement)), `focus after ${i + 1} tabs`).toBe(true);
  }
  // Closing returns focus to the header's button.
  await dialog.getByRole('button', { name: 'Close assistant' }).click();
  await expect(dialog).toBeHidden();
  await expect(talk).toBeFocused();
});

test('a question sent before the earlier thread has loaded keeps its answer', async ({ page }) => {
  // The earlier thread (GET .../chat/:id) arrives only once the question has
  // been sent, just before its answer streams in: as on a slow network or a
  // waking API. It used to replace the thread, and the answer then crashed the page.
  const errors = collectPageErrors(page);
  let releaseHistory!: () => void;
  const historyHeld = new Promise<void>((resolve) => (releaseHistory = resolve));
  await page.route(/\/api\/ai-chat\/chat\/[^/?]+$/, async (route) => {
    await historyHeld;
    await route.fulfill({ response: await route.fetch() });
  });
  await page.route(/\/api\/ai-chat\/chat$/, async (route) => {
    const history = page.waitForResponse(/\/api\/ai-chat\/chat\/[^/?]+$/);
    releaseHistory();
    await history;
    await page.waitForTimeout(200);
    await route.continue();
  });

  await page.goto('/');
  await page.getByRole('banner').getByRole('button', { name: 'Talk to my AI' }).click();
  const dialog = assistant(page);
  await dialog.getByRole('textbox', { name: 'Message' }).fill('What have you shipped?');
  await dialog.getByRole('button', { name: 'Send message' }).click();

  await expect(dialog.getByText('Fixture answer: two live products run on this site.')).toBeVisible();
  await expect(dialog.getByText('What have you shipped?')).toBeVisible();
  expect(errors).toEqual([]);
});

test('phone: the header opens the assistant, and closing it returns there', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch journey');
  await page.goto('/');
  const talk = page.getByRole('banner').getByRole('button', { name: 'Talk to my AI' });
  await talk.tap();
  const dialog = assistant(page);
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Close assistant' }).tap();
  await expect(dialog).toBeHidden();
  await expect(talk).toBeFocused();
});

const MOCK_API = `http://localhost:${process.env.E2E_API_PORT ?? 4100}`;
const newEmail = () => `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;

/** The token the API would have emailed (the mock API keeps it for tests). */
async function emailedToken(page: Page, email: string, kind: 'verify' | 'reset'): Promise<string> {
  const response = await page.request.get(`${MOCK_API}/__test/last-link?email=${encodeURIComponent(email)}&kind=${kind}`);
  expect(response.ok(), `a ${kind} link was emailed to ${email}`).toBe(true);
  return ((await response.json()) as { token: string }).token;
}

async function signUp(page: Page, email: string, password: string) {
  await page.goto('/saas/signup');
  await expect(page.getByText('Free. Subscribe when you want your numbers.')).toBeVisible();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: /create/i }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Check your inbox');
}

async function confirmEmail(page: Page, email: string, password: string) {
  // The emailed link carries its token in the fragment; the password chosen at sign-up confirms it.
  await page.goto(`/saas/verify-email#token=${await emailedToken(page, email, 'verify')}`);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Confirm and continue' }).click();
  await expect(page).toHaveURL(/\/saas\/dashboard$/);
}

async function logIn(page: Page, email: string, password: string) {
  await page.goto('/saas/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: /log in/i }).click();
  await expect(page).toHaveURL(/\/saas\/dashboard$/);
}

test('sign up, confirm the email, log out, log back in', async ({ page }) => {
  const email = newEmail();
  const password = 'fixture-password-1';
  await signUp(page, email, password);
  await confirmEmail(page, email, password);

  // A new account has no subscription yet: the dashboard asks for one, in test mode.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unlock your dashboard');
  await expect(page.getByRole('main').getByRole('note')).toContainText('(livemode: false): no real money is charged');
  await expect(page.getByRole('main').getByRole('note')).toContainText('4242 4242 4242 4242');

  await page.getByRole('button', { name: 'Log out' }).first().click();
  await expect(page).toHaveURL(/\/saas\/login/);

  await logIn(page, email, password);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unlock your dashboard');
});

test('before subscribing: the sample dashboard leads to settings, not sign-up, and settings names its panels', async ({ page, isMobile }) => {
  const email = newEmail();
  await signUp(page, email, 'fixture-password-1');
  await confirmEmail(page, email, 'fixture-password-1');

  await expect(page.getByRole('button', { name: 'Continue to checkout' })).toBeVisible();
  if (!isMobile) {
    // Coming back to the dashboard, the first Tab offers a way past the sidebar.
    await page.goto('/saas/dashboard');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
  }
  const sample = page.locator('#demo');
  await expect(sample).toContainText('Sample data');
  await expect(sample.getByRole('link', { name: 'Try it with your accounts' })).toHaveCount(0);
  const choose = sample.getByRole('link', { name: 'Choose what to track' });
  await choose.scrollIntoViewIfNeeded();
  await (isMobile ? choose.tap() : choose.click());
  await expect(page).toHaveURL(/\/saas\/dashboard\/settings$/);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Settings');
  // No billing account before the first checkout, so no Billing panel.
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(['Sources', 'Delete account']);
  await expect(page.getByRole('region', { name: 'Sources' }).getByLabel('GitHub username')).toBeVisible();
});

test('a signed-in customer coming back from another site, as from Stripe, is still signed in', async ({ page }) => {
  // Stripe's Checkout and billing portal send customers back with a link
  // from their own site. A data: page is another site to the browser too.
  const email = newEmail();
  const password = 'fixture-password-1';
  await signUp(page, email, password);
  await confirmEmail(page, email, password);

  const dashboard = new URL('/saas/dashboard', page.url()).toString();
  await page.goto(`data:text/html,<a href="${dashboard}">Back to the site</a>`);
  await page.getByRole('link', { name: 'Back to the site' }).click();
  await expect(page).toHaveURL(/\/saas\/dashboard$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unlock your dashboard');
});

test('an unconfirmed account can’t log in, and confirming needs its password', async ({ page }) => {
  const email = newEmail();
  await signUp(page, email, 'fixture-password-1');

  await page.goto('/saas/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('fixture-password-1');
  await page.getByRole('button', { name: /log in/i }).click();
  await expect(page.getByText('Just signed up? Confirm your email first.')).toBeVisible();

  await page.goto(`/saas/verify-email#token=${await emailedToken(page, email, 'verify')}`);
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: 'Confirm and continue' }).click();
  await expect(page.getByText('That password doesn’t match the one chosen at sign-up.')).toBeVisible();

  await page.getByLabel('Password').fill('fixture-password-1');
  await page.getByRole('button', { name: 'Confirm and continue' }).click();
  await expect(page).toHaveURL(/\/saas\/dashboard$/);
});

test('a used confirmation link is refused with a way forward', async ({ page }) => {
  const email = newEmail();
  await signUp(page, email, 'fixture-password-1');
  const token = await emailedToken(page, email, 'verify');
  await page.request.post(`${MOCK_API}/api/saas/auth/verify-email`, { data: { token, password: 'fixture-password-1' } });

  await page.goto(`/saas/verify-email#token=${token}`);
  await page.getByLabel('Password').fill('fixture-password-1');
  await page.getByRole('button', { name: 'Confirm and continue' }).click();
  await expect(page.getByText('This link has expired or was already used.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sign up again' })).toBeVisible();
});

test('forgot password: the reset link sets a new one and signs in', async ({ page }) => {
  const email = newEmail();
  await signUp(page, email, 'old-password-1');

  await page.goto('/saas/login');
  await page.getByRole('link', { name: 'Forgot your password?' }).click();
  await expect(page).toHaveURL(/\/saas\/forgot-password$/);
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Check your inbox');

  await page.goto(`/saas/reset-password#token=${await emailedToken(page, email, 'reset')}`);
  await page.getByLabel('New password').fill('new-password-2');
  await page.getByRole('button', { name: 'Save and sign in' }).click();
  await expect(page).toHaveURL(/\/saas\/dashboard$/);
  // The reset link proved the inbox, so the account is confirmed too.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unlock your dashboard');

  await page.getByRole('button', { name: 'Log out' }).first().click();
  await logIn(page, email, 'new-password-2');
});

test('a reset page without a token says so and offers a new link', async ({ page }) => {
  await page.goto('/saas/reset-password');
  await expect(page.getByText('This link is incomplete.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save and sign in' })).toBeDisabled();
});

test('deleting the account from settings', async ({ page }) => {
  const email = newEmail();
  await signUp(page, email, 'fixture-password-1');
  await confirmEmail(page, email, 'fixture-password-1');
  await page.goto('/saas/dashboard/settings');

  const password = page.getByLabel('Your password');
  await password.fill('wrong-password');
  // Its show/hide toggle, like every password field's (password.spec.ts).
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await expect(page.getByText('That password is not right.')).toBeVisible();
  await expect(password).toHaveAttribute('type', 'password');

  await password.fill('fixture-password-1');
  await page.getByRole('button', { name: 'Delete my account' }).click();
  await expect(page).toHaveURL(/\/saas\/account-deleted$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your account is deleted');

  await page.goto('/saas/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('fixture-password-1');
  await page.getByRole('button', { name: /log in/i }).click();
  await expect(page.getByText('Invalid email or password')).toBeVisible();
});

test('a wrong password is refused with a message', async ({ page }) => {
  await page.goto('/saas/login');
  await page.getByLabel('Email').fill('nobody@example.com');
  await page.getByLabel('Password').fill('not-the-password');
  await page.getByRole('button', { name: /log in/i }).click();
  await expect(page.getByText('Invalid email or password')).toBeVisible();
  await expect(page).toHaveURL(/\/saas\/login$/);
});

test('an unknown page is a real 404 with a way back', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle(/Page not found/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page doesn’t exist.');
  expect((await page.goto('/projects/no-such-project'))?.status()).toBe(404);
});
