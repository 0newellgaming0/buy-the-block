import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
const root = resolve(process.env.BTB_BROWSER_ROOT || process.cwd());
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.svg':'image/svg+xml', '.png':'image/png' };
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const target = resolve(root, '.' + normalize(pathname === '/' ? '/index.html' : pathname));
    if (!target.startsWith(root)) throw new Error('Path outside project');
    const info = await stat(target);
    if (!info.isFile()) throw new Error('Not a file');
    res.writeHead(200, { 'content-type': types[extname(target)] || 'application/octet-stream' });
    res.end(await readFile(target));
  } catch { res.writeHead(404); res.end('Not found'); }
});
await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
const port = server.address().port;
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const response = await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
  if (!response?.ok()) throw new Error(`Homepage returned HTTP ${response?.status()}`);
  await page.waitForTimeout(800);
  const title = await page.title();
  const bodyText = await page.locator('body').innerText();
  if (!title || !bodyText.trim()) throw new Error('Application shell did not render meaningful content.');
  if (await page.locator('#panel-settings #reset-game').count() !== 1) throw new Error('Save reset must exist inside Settings.');
  if (await page.locator('footer #reset-game').count() !== 0) throw new Error('Save reset must not appear in the global footer.');
  if (await page.locator('#specialty-store-listings').count() !== 1) throw new Error('Bus Token specialty store is missing from the marketplace.');
  if (await page.locator('#gang-vehicle-management').count() !== 0) throw new Error('Gang vehicle assignment must not appear on the fighting characters page.');
  const artwork = await page.evaluate(async () => {
    const paths = [
      '/assets/catalog/phone-basic.webp',
      '/assets/catalog/premium-phone.webp',
      '/assets/catalog/item-crafting-sprite-atlas.svg#view-bandage-roll',
      '/assets/catalog/item-crafting-sprite-atlas.svg#view-folding-chair',
      '/assets/catalog/item-crafting-sprite-atlas.svg#view-hammer',
      '/assets/catalog/item-crafting-sprite-atlas.svg#view-barbecue-plate',
      '/assets/catalog/vehicle-sprite-atlas.svg#view-pickup'
    ];
    return Promise.all(paths.map(src => new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve({src, ok: image.naturalWidth > 0 && image.naturalHeight > 0});
      image.onerror = () => resolve({src, ok: false});
      image.src = src;
    })));
  });
  if (artwork.some(item => !item.ok)) throw new Error('One or more cellphone or manifest sprite images failed to load: ' + JSON.stringify(artwork));
  if (errors.length) throw new Error('Browser console errors: ' + errors.join(' | '));
  console.log(JSON.stringify({ ok: true, status: response.status(), title, bodyCharacters: bodyText.length, consoleErrors: errors.length }, null, 2));
} finally {
  if (browser) await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
