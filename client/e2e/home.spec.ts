import { expect, test, type Page, type Route } from '@playwright/test';
import { expectHitTarget } from './support';

const HEADLINE = 'Ideas into intelligent digital products.';

test.use({ reducedMotion: 'reduce' });

const assistant = (page: Page) => page.locator('[role="dialog"][aria-labelledby="assistant-title"]');
const message = (page: Page) => assistant(page).getByLabel('Message', { exact: true });

test('home page renders its one h1', async ({ page }) => {
  await page.goto('/');
  const h1 = page.getByRole('heading', { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText(HEADLINE);
});

test('the sections follow in order: about, projects, capabilities, contact', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText([
    'Built on an engineering mindset.',
    'Technology with purpose.',
    'One engineer. Multiple disciplines.',
    'Have an idea worth building?',
  ]);
});

test.describe('the hero', () => {
  test('its main action, the AI assistant, is on the first screen and opens the chat', async ({ page, isMobile }) => {
    await page.goto('/');
    const talk = page.getByRole('region', { name: HEADLINE }).getByRole('button', { name: 'Talk to my AI assistant' });
    await expect(talk).toBeInViewport({ ratio: 1 });
    await expectHitTarget(talk);
    await (isMobile ? talk.tap() : talk.click());
    await expect(assistant(page)).toBeVisible();
    await expect(assistant(page).getByRole('button', { name: 'Ask a question' })).toHaveAttribute('aria-pressed', 'true');
    // Before anything is typed, the box says what not to share, and links how chats are handled.
    await expect(assistant(page).getByRole('textbox', { name: 'Message' })).toHaveAccessibleDescription(
      /don't share sensitive personal data or confidential client details: chats are kept for 30 days/,
    );
    await expect(assistant(page).getByRole('link', { name: 'How chats are handled' })).toHaveAttribute('href', '/privacy#section-the-assistant');
  });

  test('"Explore my work" opens the work index', async ({ page, isMobile }) => {
    await page.goto('/');
    const explore = page.getByRole('region', { name: HEADLINE }).getByRole('link', { name: 'Explore my work' });
    await (isMobile ? explore.tap() : explore.click());
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Work');
  });
});

test('"Ask my AI about my background" puts the question in the message box', async ({ page, isMobile }) => {
  await page.goto('/');
  const ask = page
    .getByRole('region', { name: 'Built on an engineering mindset.' })
    .getByRole('button', { name: 'Ask my AI about my background' });
  await (isMobile ? ask.tap() : ask.click());
  await expect(message(page)).toHaveValue('How did you move from civil engineering to software?');
});

test.describe('selected projects', () => {
  const section = (page: Page) => page.getByRole('region', { name: 'Technology with purpose.' });

  test('shows the two live products and no commerce project', async ({ page }) => {
    await page.goto('/');
    const cards = section(page).getByRole('listitem');
    await expect(cards).toHaveCount(2);
    await expect(cards.getByRole('heading', { level: 3 })).toHaveText(['01. Creator Dashboard', '02. AI knowledge assistant']);
    await expect(page.locator('main')).not.toContainText(/shopify|storefront|commerce/i);
  });

  test('"Creator Dashboard" opens the SaaS page', async ({ page, isMobile }) => {
    await page.goto('/');
    const dashboard = section(page).getByRole('link', { name: 'Creator Dashboard', exact: true });
    await dashboard.scrollIntoViewIfNeeded();
    await expectHitTarget(dashboard);
    await (isMobile ? dashboard.tap() : dashboard.click());
    await expect(page).toHaveURL(/\/saas$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/One dashboard/);
  });

  test('"AI knowledge assistant" opens the assistant', async ({ page, isMobile }) => {
    await page.goto('/');
    const ask = section(page).getByRole('button', { name: 'AI knowledge assistant', exact: true });
    await ask.scrollIntoViewIfNeeded();
    await expectHitTarget(ask);
    await (isMobile ? ask.tap() : ask.click());
    await expect(assistant(page).getByRole('heading', { name: 'Portfolio assistant' })).toBeVisible();
  });

  test('"View all projects" opens the work index', async ({ page, isMobile }) => {
    await page.goto('/');
    const all = section(page).getByRole('link', { name: 'View all projects' });
    await (isMobile ? all.tap() : all.click());
    await expect(page).toHaveURL(/\/projects$/);
  });
});

test('each capability asks the assistant about it', async ({ page, isMobile }) => {
  await page.goto('/');
  const capabilities = page.getByRole('region', { name: 'One engineer. Multiple disciplines.' });
  await expect(capabilities.getByRole('button')).toHaveText([
    'Full-stack development: ask my AI assistant',
    'AI engineering: ask my AI assistant',
    'Cloud architecture: ask my AI assistant',
    'System design: ask my AI assistant',
  ]);
  const tile = capabilities.getByRole('button', { name: /^AI engineering/ });
  await (isMobile ? tile.tap() : tile.click());
  await expect(message(page)).toHaveValue('How does your AI knowledge assistant work?');
});

test("if the assistant's code cannot load, the panel says so and loads when asked again", async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const scripts = '**/_next/static/chunks/*.js';
  const offline = (route: Route) => route.abort('internetdisconnected');
  await page.route(scripts, offline);
  const entry = page.locator('#assistant-entry');
  await entry.click();
  const shell = page.getByRole('dialog', { name: 'Portfolio assistant' });
  await expect(shell.getByRole('alert')).toContainText('did not load');
  // Closing and opening again tries again; so does "Try again".
  await shell.getByRole('button', { name: 'Close assistant' }).click();
  await expect(entry).toBeFocused();
  await entry.click();
  await expect(shell.getByRole('alert')).toContainText('did not load');
  await page.unroute(scripts, offline);
  await shell.getByRole('button', { name: 'Try again' }).click();
  await expect(message(page)).toBeFocused();
});
