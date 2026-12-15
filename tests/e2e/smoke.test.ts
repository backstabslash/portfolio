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
    expect(ogImage).toBe(new URL('/og.png', 'https://backstabslash.com').href);
    expect((await request.get('/og.png')).ok()).toBe(true);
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

  test('particle canvas exists', async ({ page }) => {
    const canvas = page.locator('#particle-canvas');
    await expect(canvas).toBeAttached();
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThan(0);
    expect(box!.height).toBeGreaterThan(0);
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
  const menu = page.getByRole('button', { name: 'Menu' });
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
