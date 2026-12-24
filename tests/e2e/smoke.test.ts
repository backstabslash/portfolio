import { test, expect } from '@playwright/test';
import config from '../../site.config';

test.describe('portfolio smoke tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('page loads without errors', async ({ page }) => {
    await expect(page).toHaveTitle(new RegExp(config.name));
  });

  test('link preview image and sitemap resolve', async ({ page, request }) => {
    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toBe('https://backstabslash.com/og.png?v=4');
    expect((await request.get('/og.png?v=4')).ok()).toBe(true);
    expect(await (await request.get('/sitemap.xml')).text()).toContain('<urlset');
  });

  test('all sections render', async ({ page }) => {
    await expect(page.locator('.hero')).toBeVisible();
    await expect(page.locator('#about')).toBeVisible();
    await expect(page.locator('#projects')).toBeVisible();
    await expect(page.locator('#work')).toBeVisible();
    await expect(page.locator('#contact')).toBeVisible();
    await expect(page.locator('.footer')).toBeVisible();
  });

  test('about links projects and the extra words from the config', async ({ page }) => {
    for (const [word, url] of [
      ['goccc', 'https://github.com/backstabslash/goccc'],
      ...Object.entries(config.about.links ?? {}),
    ]) {
      await expect(page.locator('.about-text a', { hasText: word })).toHaveAttribute('href', url);
    }
  });

  test('theme toggle switches theme', async ({ page }) => {
    const html = page.locator('html');
    const initialTheme = await html.getAttribute('data-theme');

    await page.click('#theme-toggle');

    const newTheme = await html.getAttribute('data-theme');
    expect(newTheme).not.toBe(initialTheme);

    await page.click('#theme-toggle');
    const restoredTheme = await html.getAttribute('data-theme');
    expect(restoredTheme).toBe(initialTheme);
  });

  test('nav links scroll to sections', async ({ page }) => {
    await page.click('a[href="#projects"]');
    const projects = page.locator('#projects');
    await expect(projects).toBeInViewport();
  });

  test('logo scrolls back to the top', async ({ page }) => {
    await page.locator('#contact').scrollIntoViewIfNeeded();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    await page.click('.nav-logo');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('project cards link to github', async ({ page }) => {
    const firstCard = page.locator('.project-card').first();
    const href = await firstCard.getAttribute('href');
    expect(href).toContain('github.com');
  });
});

test('keyboard users can skip navigation and identify project destinations', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.locator('.project-card').first()).toHaveAccessibleName(
    `${config.projects[0].title} on GitHub`,
  );
});

test('mobile menu isolates the page, closes on Escape and follows section links', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  const menu = page.locator('#nav-toggle');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('main')).toHaveJSProperty('inert', true);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'About' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.getByRole('link', { name: 'Work', exact: true }).click();
  await expect(page.locator('#work')).toBeFocused();
  await expect(page.locator('#work h2')).toBeInViewport();
  await expect(page.locator('main')).toHaveJSProperty('inert', false);
});

test('the contact button on phones lands with its heading below the header', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator('.hero .btn-primary').click();
  await expect(page.locator('#contact')).toBeInViewport();
  const header = await page.locator('#nav').boundingBox();
  const heading = await page.locator('#contact h2').boundingBox();
  expect(heading!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
});

test('landscape navigation fits and resizing releases the page', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 320 });
  await page.goto('/');
  await page.locator('#nav-toggle').click();
  for (const control of await page.locator('#nav-links > :is(a, button)').all()) {
    await expect(control).toBeInViewport({ ratio: 1 });
  }
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.locator('body')).not.toHaveCSS('overflow-y', 'hidden');
  await expect(page.locator('main')).toHaveJSProperty('inert', false);
  await expect(page.locator('#nav-toggle')).toHaveAttribute('aria-expanded', 'false');
});

test('the penguin can be changed, undone, and put back from the footer', async ({ page }) => {
  const { penguin } = config;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const toggle = page.locator('#penguin-toggle');
  const panel = page.locator('#penguin-panel');
  const canvas = page.locator('#penguin-canvas');
  const message = page.locator('#penguin-message');
  const stones = page.getByRole('button', { name: /^stones/ });
  await expect(panel).toBeHidden();
  await expect(toggle).toHaveAccessibleName(penguin.button.closed);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(message).toHaveText(penguin.opened);
  await stones.click();
  await expect(message).toHaveText(penguin.changes.stones);
  await expect(canvas).toHaveAccessibleName(/three stones/);
  await stones.click();
  await expect(message).toHaveText(penguin.undone.stones);
  await expect(canvas).toHaveAccessibleName(/one stone/);

  await stones.click();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAccessibleName(penguin.button.touched);

  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(page.locator('#contact #penguin-canvas')).toBeVisible();
  await page.getByRole('button', { name: 'Put it back' }).click();
  await expect(canvas).toHaveAccessibleName(/one stone/);
  await expect(page.locator('#penguin-status')).toHaveText(penguin.status.restored);
});

test('an unknown address gets a 404 page that leads home', async ({ page }) => {
  const response = await page.goto('/nope');
  expect(response!.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(config.notFound.heading);
  await expect(page.getByAltText(config.notFound.imageAlt).filter({ visible: true })).toHaveCount(
    1,
  );
  await page.getByRole('link', { name: config.notFound.button }).click();
  await expect(page.locator('.hero')).toBeVisible();
});

test('the page works without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('#penguin-dock')).toBeHidden();
  await expect(page.locator('#hero-stage')).toBeHidden();
  expect(errors).toEqual([]);
});
