import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({
  ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: 'chrome' }),
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error' && !message.text().includes('503')) errors.push(message.text());
});
const button = (name) => page.getByRole('button', { name, exact: true });
const projectLinks = () => page.getByRole('link', { name: /case study$/i }).evaluateAll((links) => links.map((link) => link.href));
const firstProjects = ['milocinema', 'pokenexora', 'aurakicks'].map((slug) => `${base}/work/${slug}`);
const pixevoraCase = `${base}/work/pixevora`;
const pixevoraLinks = [['Source code', 'https://github.com/miketanaquin/pixevora'], ['Live demo', 'https://pixevora.netlify.app/']];
const pokenexoraCard = page.locator('.project-card').filter({
  has: page.getByRole('link', { name: 'PokéNexora case study', exact: true }),
});
const assertPokenexoraLinks = async (scope) => {
  assert.equal(await scope.getByRole('link', { name: 'Source code', exact: true }).getAttribute('href'), 'https://github.com/miketanaquin/pokenexora');
  assert.equal(await scope.getByRole('link', { name: 'Live demo', exact: true }).getAttribute('href'), 'https://pokenexora.netlify.app/');
};
const assertImagesLoaded = () => page.locator('main img').evaluateAll(async (images) => {
  for (const image of images) image.loading = 'eager';
  await Promise.all(images.map((image) => image.decode()));
});

try {
  await mkdir('test-results', { recursive: true });
  const routes = ['/', '/work', '/playground'];
  for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of routes) {
      const response = await page.goto(base + path, { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(overflow <= 1, `${path} overflows at ${width}px by ${overflow}px`);
    }
    console.log('Responsive routes verified at', width);
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base);
  await page.getByText('Documented projects', { exact: true }).locator('..').getByText('08', { exact: true }).waitFor();
  assert.equal(await page.getByText('Pixevora', { exact: true }).count(), 0);
  assert.deepEqual(await projectLinks(), firstProjects);
  await assertPokenexoraLinks(pokenexoraCard);
  await page.locator('.orbit-ready').waitFor({ timeout: 10_000 });
  const sceneDrawn = await page.locator('.hero-orbit canvas').evaluate((canvas) => canvas.width > 500 && canvas.height > 400);
  assert.ok(sceneDrawn);
  await assertImagesLoaded();
  await page.screenshot({ path: 'test-results/home-desktop.png', fullPage: true, animations: 'disabled' });
  await page.keyboard.press('Control+k');
  const palette = page.getByRole('dialog', { name: 'Command palette' });
  await palette.waitFor();
  for (const title of ['Multimedia Streaming', 'Sneaker E-commerce', 'Pixevora']) {
    assert.equal(await palette.getByRole('link', { name: title, exact: true }).count(), 0);
  }
  await page.getByRole('textbox', { name: 'Find a command or project' }).fill('doesnotexist');
  await palette.getByText('No commands or projects found.').waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await palette.isVisible(), false);

  await page.getByRole('button', { name: /Open command palette/ }).click();
  const search = page.getByRole('textbox', { name: 'Find a command or project' });
  await search.fill('togredmot');
  await search.press('Enter');
  await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced');
  await page.locator('.orbit-ready').waitFor({ state: 'detached' });
  await page.getByRole('button', { name: /Open command palette/ }).click();
  await search.fill('devgrid');
  await search.press('Enter');
  assert.ok(await page.locator('html.developer-grid').count());

  await page.getByRole('link', { name: 'Download résumé', exact: true }).click({ trial: true });
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download résumé', exact: true }).click();
  assert.match((await download).suggestedFilename(), /\.pdf$/);
  await button('Copy email').click();
  await page.getByText('Email address copied.', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'tanaquinmike@gmail.com');

  await page.route('**/api/github', (route) => route.fulfill({ status: 503, json: { error: 'Unavailable' } }));
  await page.reload();
  await page.getByRole('heading', { name: 'GitHub activity' }).scrollIntoViewIfNeeded();
  await page.getByText('GitHub activity is unavailable right now.').waitFor();
  await page.unroute('**/api/github');
  await page.route('**/api/github', (route) => route.fulfill({
    status: 200, json: { count: 1, repos: [{ name: 'Test fixture', url: 'https://example.com/', pushedAt: '2026-12-09T00:00:00Z' }] },
  }));
  await button('Try again').click();
  await page.getByRole('link', { name: 'Test fixture' }).waitFor();
  await page.unroute('**/api/github');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(base);
  await button('Open menu').click();
  const menu = page.getByRole('dialog', { name: 'Mobile menu' });
  await menu.getByRole('link', { name: 'About' }).click();
  await menu.waitFor({ state: 'hidden' });
  await page.waitForURL((url) => url.hash === '#about');
  await page.goto(base);
  await assertImagesLoaded();
  await page.screenshot({ path: 'test-results/home-mobile.png', fullPage: true, animations: 'disabled' });
  assert.equal(await page.locator('.orbit-ready').count(), 0);
  assert.ok(await page.locator('.orbit-fallback').evaluate((image) => image.complete && image.naturalWidth > 0));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.evaluate(() => localStorage.removeItem('mike-motion'));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(base + '/work');
  const pixevora = page.locator('.project-card').filter({ has: page.getByRole('link', { name: 'Pixevora case study', exact: true }) });
  const pixevoraImage = pixevora.getByRole('img', { name: /Desktop Pixevora homepage/ });
  await pixevora.getByText(/^02 \/ photography & editorial$/i).waitFor();
  await pixevora.getByText('Portfolio project · Web application development', { exact: true }).waitFor();
  await pixevora.getByRole('list', { name: 'Pixevora technologies' }).getByText('Unsplash', { exact: true }).waitFor();
  await pixevoraImage.scrollIntoViewIfNeeded();
  assert.ok(await pixevoraImage.evaluate(async (image) => { await image.decode(); return image.naturalWidth > 0; }));
  for (const [name, url] of pixevoraLinks) {
    const link = pixevora.getByRole('link', { name, exact: true });
    assert.equal(await link.getAttribute('href'), url);
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
    await context.route(url, (route) => route.fulfill({ body: name }));
    const popup = context.waitForEvent('page');
    await link.click();
    const newTab = await popup;
    await newTab.waitForURL(url);
    await newTab.close();
    await context.unroute(url);
    assert.equal(new URL(page.url()).pathname, '/work');
  }
  const projects = await projectLinks();
  assert.equal(projects.length, 9);
  assert.deepEqual(projects.slice(0, 4), [firstProjects[0], pixevoraCase, ...firstProjects.slice(1)]);
  await assertPokenexoraLinks(pokenexoraCard);

  await pixevoraImage.scrollIntoViewIfNeeded();
  const imageBounds = await pixevoraImage.boundingBox();
  assert.ok(imageBounds);
  await page.mouse.click(imageBounds.x + imageBounds.width / 2, imageBounds.y + imageBounds.height / 2);
  await page.waitForURL(pixevoraCase);
  await page.getByRole('heading', { level: 1, name: 'Pixevora.' }).waitFor();
  for (const section of ['Objective', 'Implementation', 'Key features']) {
    await page.getByRole('heading', { level: 2, name: section, exact: true }).waitFor();
  }
  assert.equal(await page.locator('.case-art img').count(), 2);
  await assertImagesLoaded();
  for (const [name, url] of pixevoraLinks) {
    const link = page.getByRole('link', { name, exact: true });
    assert.equal(await link.getAttribute('href'), url);
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.equal(await link.getAttribute('rel'), 'noopener noreferrer');
  }

  await page.setViewportSize({ width: 390, height: 900 });
  await page.getByRole('link', { name: 'All projects', exact: true }).click();
  await page.waitForURL(base + '/work');
  await pixevora.getByRole('link', { name: 'Pixevora case study', exact: true }).press('Enter');
  await page.waitForURL(pixevoraCase);
  await page.getByRole('img', { name: 'Mobile view of the Pixevora homepage' }).waitFor();
  await assertImagesLoaded();
  await page.setViewportSize({ width: 1440, height: 900 });

  for (const url of projects) {
    assert.equal((await page.goto(url)).status(), 200);
    assert.equal(await page.getByRole('heading', { level: 1 }).count(), 1);
    assert.ok(await page.locator('link[rel=canonical]').getAttribute('href'));
  }

  await page.goto(base + '/work/pokenexora');
  await page.getByRole('heading', { level: 1, name: 'PokéNexora.' }).waitFor();
  await assertPokenexoraLinks(page);
  assert.equal(await page.locator('.case-art img').count(), 2);
  await assertImagesLoaded();

  const sitemap = await (await context.request.get(base + '/sitemap.xml')).text();
  assert.ok(sitemap.includes('/work/pokenexora'));
  assert.ok(sitemap.includes('/work/pixevora'));
  for (const [retired, current, demo, source] of [
    ['multimedia-streaming', 'milocinema', 'https://milocinema.netlify.app/', 'https://github.com/miketanaquin/video-streaming-website'],
    ['sneaker-commerce', 'aurakicks', 'https://aura-kicks.netlify.app/', 'https://github.com/miketanaquin/sneaker-ecommerce-website'],
  ]) {
    assert.ok(!projects.includes(base + `/work/${retired}`));
    assert.ok(!sitemap.includes(`/work/${retired}`));
    assert.ok(sitemap.includes(`/work/${current}`));
    const response = await context.request.get(base + `/work/${retired}`, { maxRedirects: 0 });
    assert.equal(response.status(), 308);
    assert.equal(new URL(response.headers().location, base).pathname, `/work/${current}`);
    await page.goto(base + `/work/${retired}`);
    assert.equal(new URL(page.url()).pathname, `/work/${current}`);
    assert.equal(await page.getByRole('link', { name: 'Live demo', exact: true }).getAttribute('href'), demo);
    assert.equal(await page.getByRole('link', { name: 'Source code', exact: true }).getAttribute('href'), source);
    assert.equal(await page.locator('.case-art img').count(), 2);
    await assertImagesLoaded();
  }

  await page.goto(base + '/playground/magnetic-interaction');
  await page.getByRole('slider', { name: 'Attraction strength' }).press('End');
  await button('Magnetic button').click();
  await page.getByText('Button activated', { exact: true }).waitFor();
  await button('Reset').click();
  assert.equal(await page.getByRole('slider', { name: 'Attraction strength' }).inputValue(), '35');

  await page.goto(base + '/playground/particle-field');
  const density = page.getByRole('slider', { name: 'Particle density' });
  await density.press('End');
  assert.equal(await density.inputValue(), '260');
  await button('Pause particles').click();
  await button('Play particles').waitFor();
  await page.getByRole('img', { name: 'Interactive particle field' }).press('ArrowRight');
  await button('Reset').click();
  assert.equal(await density.inputValue(), '100');

  await page.goto(base + '/playground/spring-physics');
  await page.getByRole('slider', { name: 'Mass' }).press('End');
  await button('Launch spring').click();
  await page.getByText('In motion', { exact: true }).waitFor();
  await button('Reset').click();
  await page.getByText('Ready', { exact: true }).waitFor();

  await page.goto(base + '/playground/orbital-geometry');
  await page.getByRole('checkbox', { name: 'Wireframe' }).check();
  await page.getByRole('slider', { name: 'Yaw' }).press('End');
  await button('Reset').click();
  assert.equal(await page.getByRole('checkbox', { name: 'Wireframe' }).isChecked(), false);
  await context.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : getContext.call(this, type, ...args);
    };
  });

  await page.goto(base + '/playground/orbital-geometry');
  await page.getByText('WebGL is unavailable. The static rendering is shown.').waitFor();

  await page.goto(base + '/playground/ui-motion');
  await page.getByRole('switch', { name: 'Notifications' }).click();
  assert.equal(await page.getByRole('switch').getAttribute('aria-checked'), 'true');
  await page.getByRole('tab', { name: 'Overview' }).press('ArrowRight');
  assert.equal(await page.getByRole('tab', { name: 'Details' }).getAttribute('aria-selected'), 'true');
  await button('Reset').click();
  assert.equal(await page.getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected'), 'true');

  for (const asset of ['/robots.txt', '/sitemap.xml', '/branding/social.png', '/branding/apple-touch-icon.png']) {
    assert.ok((await context.request.get(base + asset)).ok(), asset);
  }
  assert.deepEqual(errors, []);
  console.log('Verified palette, navigation, clipboard, résumé, 9 case studies, 2 project redirects, 5 labs, API states, reduced motion, WebGL and fallback, metadata, and client errors.');
} finally {
  await browser.close();
}

