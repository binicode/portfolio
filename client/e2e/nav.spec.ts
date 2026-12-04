import { expect, test, type Page } from '@playwright/test';

// The header marks one link at a time: the section in view (About on the
// home page, Contact at the foot of every page) as the current location, or
// else the current page (Work on the work index).

test.use({ reducedMotion: 'reduce' });

/** The header's links where they show: inline from 768px, in Menu below. */
async function links(page: Page, isMobile: boolean) {
  if (isMobile) {
    const menu = page.locator('#site-menu');
    if (!(await menu.evaluate((el) => el.matches(':popover-open')))) await menu.evaluate((el) => (el as HTMLElement).showPopover());
    return menu;
  }
  return page.getByRole('navigation', { name: 'Primary' });
}

async function marked(page: Page, isMobile: boolean) {
  const nav = await links(page, isMobile);
  const result: Record<string, string | null> = {};
  for (const name of ['Work', 'About', 'Contact']) result[name] = await nav.getByRole('link', { name, exact: true }).getAttribute('aria-current');
  if (isMobile) await page.locator('#site-menu').evaluate((el) => (el as HTMLElement).hidePopover());
  return result;
}

const scrollTo = (page: Page, id: string) => page.evaluate((target) => document.getElementById(target)!.scrollIntoView(), id);
const scrollToBottom = (page: Page) => page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

test('home: About while its section is in view, Contact at the foot, nothing at the top', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect.poll(() => marked(page, isMobile)).toEqual({ Work: null, About: null, Contact: null });
  await scrollTo(page, 'about');
  await expect.poll(() => marked(page, isMobile)).toEqual({ Work: null, About: 'location', Contact: null });
  await scrollTo(page, 'work');
  await expect.poll(() => marked(page, isMobile)).toEqual({ Work: null, About: null, Contact: null });
  await scrollToBottom(page);
  await expect.poll(() => marked(page, isMobile)).toEqual({ Work: null, About: null, Contact: 'location' });
});

test('work index: Work is the page; at the foot Contact carries the line', async ({ page, isMobile }) => {
  await page.goto('/projects');
  await expect.poll(() => marked(page, isMobile)).toEqual({ Work: 'page', About: null, Contact: null });
  const work = (await links(page, isMobile)).getByRole('link', { name: 'Work', exact: true });
  await expect(work).toHaveCSS('text-decoration-line', 'underline');
  if (isMobile) await page.locator('#site-menu').evaluate((el) => (el as HTMLElement).hidePopover());

  await scrollToBottom(page);
  await expect.poll(() => marked(page, isMobile)).toEqual({ Work: 'page', About: null, Contact: 'location' });
  const nav = await links(page, isMobile);
  // One line at a time.
  await expect(nav.getByRole('link', { name: 'Contact', exact: true })).toHaveCSS('text-decoration-line', 'underline');
  await expect(nav.getByRole('link', { name: 'Work', exact: true })).toHaveCSS('text-decoration-line', 'none');
});

test('About from another page lands on the home section and marks it', async ({ page, isMobile }) => {
  await page.goto('/projects');
  const nav = await links(page, isMobile);
  const about = nav.getByRole('link', { name: 'About', exact: true });
  await (isMobile ? about.tap() : about.click());
  await expect(page).toHaveURL(/\/#about$/);
  await expect(page.locator('#about')).toBeInViewport();
  await expect.poll(() => marked(page, isMobile)).toEqual({ Work: null, About: 'location', Contact: null });
});
