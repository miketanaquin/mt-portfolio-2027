import sharp from 'sharp';

const viewports = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 430, height: 900 },
};

/** @param {import('playwright-core').Browser} browser @param {string} url */
export async function captureWork(browser, url) {
  const origin = new URL(url).origin;
  /** @type {Record<string, Buffer>} */
  const screenshots = {};

  for (const [name, viewport] of Object.entries(viewports)) {
    const context = await browser.newContext({
      viewport, isMobile: name === 'mobile', hasTouch: name === 'mobile',
      deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block',
      acceptDownloads: false,
    });
    try {
      await context.route('**/*', (route) => {
        const request = route.request();
        const asset = new URL(request.url());
        const imageOrFont = ['image', 'font', 'stylesheet'].includes(request.resourceType());
        const publicAsset = ['images.unsplash.com', 'fonts.googleapis.com', 'fonts.gstatic.com'].includes(asset.hostname);
        return asset.origin === origin || (asset.protocol === 'https:' && imageOrFont && publicAsset)
          ? route.continue()
          : route.abort();
      });
      await context.routeWebSocket('**/*', (socket) => socket.close());
      const page = await context.newPage();
      const response = await page.goto(url, { waitUntil: 'load', timeout: 20_000 });
      if (!response?.ok() || new URL(page.url()).origin !== origin || !response.headers()['content-type']?.includes('text/html')) {
        throw new Error('The live page did not return a successful HTML response on its production origin.');
      }
      await page.evaluate(async () => {
        const aboveFold = Array.from(document.images).filter((image) => image.getBoundingClientRect().top < innerHeight);
        await Promise.race([
          Promise.allSettled([document.fonts.ready, ...aboveFold.map((image) => image.decode())]),
          new Promise((resolve) => setTimeout(resolve, 2_000)),
        ]);
      });
      screenshots[name] = await sharp(await page.screenshot({ animations: 'disabled', timeout: 8_000 })).webp({ quality: 84 }).toBuffer();
    } finally {
      await context.close();
    }
  }

  return screenshots;
}
