import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const { chromium, webkit } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
// Pass the deployed subpath in DEMO_URL to catch bundles that still request images from the domain root.
const base = new URL(process.env.DEMO_URL || 'http://127.0.0.1:18774/webite-hr-18749-demo/');
const captures = process.env.DEMO_SCREENSHOTS;
if (captures) await mkdir(captures, { recursive: true });

const workPages = {
  super_admin: 'settings-center', hr: 'roster', store_manager: 'monthly-attendance',
  regional_manager: 'costs', finance: 'costs', cashier: 'cashier', executive: 'organization-chart',
};
const browsers = [
  {
    name: 'iPhone', launch: () => webkit.launch(),
    agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.54',
  },
  {
    name: 'Android', launch: () => chromium.launch({ channel: 'chrome' }),
    agent: 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0 Mobile Safari/537.36 MicroMessenger/8.0.54',
  },
];

function sameSiteAsset(source) {
  const image = new URL(source);
  return image.origin === base.origin && image.pathname.startsWith(base.pathname + 'assets/webite_hr/workspace/');
}

await Promise.all(browsers.map(async ({ name, launch, agent }) => {
  const browser = await launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
      deviceScaleFactor: 3, userAgent: agent, locale: 'zh-HK',
    });
    page.setDefaultTimeout(12000);
    const failedImages = [];
    const cancelledImages = new Set();
    page.on('response', response => {
      if (response.request().resourceType() === 'image' && response.status() >= 400) {
        failedImages.push(response.status() + ' ' + response.url());
      }
    });
    page.on('requestfailed', request => {
      if (request.resourceType() !== 'image') return;
      if (/abort|cancel/i.test(request.failure()?.errorText || '')) cancelledImages.add(request.url());
      else failedImages.push(request.failure()?.errorText + ' ' + request.url());
    });

    for (const [role, workPage] of Object.entries(workPages)) {
      for (const section of ['home', workPage]) {
        const url = new URL(base);
        url.searchParams.set('role', role);
        url.searchParams.set('view', section);
        url.hash = 'screen/' + section;
        const label = name + ' ' + role + '/' + section;
        assert.equal((await page.goto(url.href)).status(), 200, label);
        const expected=role==='super_admin'?'settings-center':section;
        await page.locator('.app-shell[data-page="'+expected+'"]').waitFor();
        if (section==='home' && ['hr','store_manager'].includes(role)) {
          const logo=page.locator('.v1-mobile-brand img:visible');
          await logo.waitFor();
          assert.ok(sameSiteAsset(await logo.evaluate(img=>img.src)),label+' logo');
          await logo.evaluate(img=>img.decode());
        }
        if (section === 'home') {
          const favicon = await page.locator('link[rel="icon"]').evaluate(link => link.href);
          assert.ok(sameSiteAsset(favicon), label + ' favicon: ' + favicon);
          const response = await page.request.get(favicon);
          assert.ok(response.ok() && response.headers()['content-type']?.startsWith('image/'), label + ' favicon');
        }

        const broken = await page.locator('img:visible').evaluateAll(images => Promise.all(
          images.map(img => img.decode().then(() => null, () => img.currentSrc)),
        ));
        assert.deepEqual(broken.filter(Boolean), [], label + ' visible images');
        assert.deepEqual(failedImages, [], label + ' image requests');
        if (captures && role === 'store_manager' && section === 'home') {
          await page.screenshot({ path: join(captures, name + '-店長首頁-390.png'), scale: 'css' });
        }
      }
    }
    for (const url of cancelledImages) {
      assert.ok(sameSiteAsset(url), name + ' cancelled image outside project');
      const image = await page.request.get(url);
      assert.ok(image.ok() && image.headers()['content-type']?.startsWith('image/'), name + ' cancelled image unavailable');
    }
    console.log('PASS ' + name + ' at 390px · 7 role homepages and 7 work pages · logos and images');
  } finally {
    await browser.close();
  }
}));
