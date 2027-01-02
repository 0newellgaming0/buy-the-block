import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, normalize } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
const root = resolve(process.env.BTB_BROWSER_ROOT || process.cwd());
const types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png' };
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
  page.on('pageerror', error => errors.push(error.stack || error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text() + ' @ ' + JSON.stringify(message.location())); });
  const response = await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
  if (!response?.ok()) throw new Error(`Homepage returned HTTP ${response?.status()}`);
  await page.waitForTimeout(800);
  // Start a clean game so the creation dialog does not intercept Marketplace clicks.
  const creationDialog = page.locator('#character-creation');
  if (await creationDialog.isVisible()) {
    await page.locator('#creation-name').evaluate(element => {
      element.value = 'Marketplace Regression';
      element.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.locator('[data-create-class]').first().evaluate(element => element.click());
    await page.locator('[data-create-next="2"]').evaluate(element => element.click());
    await page.waitForFunction(() => !!document.querySelector('[data-create-trait]'), null, { timeout: 5000 });
    await page.locator('[data-create-trait]').first().click();
    const skillCount = await page.locator('.creation-skill').count();
    let allocationAttempts = 0;
    while (true) {
      const remainingText = await page.locator('.creation-skill-head strong').innerText();
      const remaining = Number.parseInt(remainingText, 10);
      if (remaining === 0) break;
      if (!Number.isFinite(remaining) || allocationAttempts++ > 40) throw new Error('Could not allocate all starting skill points for browser smoke test.');
      let allocated = false;
      for (let i = 0; i < skillCount; i++) {
        const plus = page.locator('.creation-skill').nth(i).locator('[data-skill-adjust][data-delta="1"]');
        if (await plus.isEnabled()) { await plus.click(); allocated = true; break; }
      }
      if (!allocated) throw new Error('Starting skill allocation has no enabled increment controls.');
    }
    await page.locator('[data-create-next="3"]').click();
    await page.locator('[data-create-difficulty]').first().click();
    await page.locator('[data-create-finish]').click();
    await page.waitForFunction(() => document.querySelector('#character-creation')?.classList.contains('hidden'), null, { timeout: 5000 });
  }
  const categoryParentCount = await page.locator('.market-category-page').evaluateAll(pages => new Set(pages.map(page => page.parentElement)).size);
  if (categoryParentCount !== 1) throw new Error('Marketplace category pages must be sibling destinations, not nested inside one another.');
  const title = await page.title();
  const bodyText = await page.locator('body').innerText();
  if (!title || !bodyText.trim()) throw new Error('Application shell did not render meaningful content.');
  if (await page.locator('#panel-settings #reset-game').count() !== 1) throw new Error('Save reset must exist inside Settings.');
  if (await page.locator('footer #reset-game').count() !== 0) throw new Error('Save reset must not appear in the global footer.');
  if (await page.locator('#specialty-store-listings').count() !== 1) throw new Error('Bus Token specialty store is missing from the marketplace.');
  if (await page.locator('#gang-vehicle-management').count() !== 0) throw new Error('Gang vehicle assignment must not appear on the fighting characters page.');
  // Exercise real Marketplace entry links and nested navigation in Chromium.
  const craftingTab = page.locator('[data-tab="crafting"]').first();
  if (!(await craftingTab.count())) throw new Error('Crafting navigation entry is missing.');
  const marketplaceShortcut = page.locator('#panel-crafting [data-open-tab="marketplace"]').first();
  if (!(await marketplaceShortcut.count())) throw new Error('The Crafting-to-Marketplace shortcut is missing.');
  const assertMarketplaceDirectory = async label => {
    await page.waitForFunction(() => {
      const panel = document.querySelector('#panel-marketplace');
      const directory = document.querySelector('#market-category-grid');
      return panel?.classList.contains('active') && directory && !directory.classList.contains('hidden');
    }, null, { timeout: 5000 }).catch(() => { throw new Error(label + ': Marketplace directory did not become visible.'); });
    if (await page.locator('#market-items').isVisible()) throw new Error(label + ': stale item category remained visible.');
    if (await page.locator('#market-machinery').isVisible()) throw new Error(label + ': stale machinery category remained visible.');
  };
  await craftingTab.evaluate(element => element.click());
  await marketplaceShortcut.evaluate(element => element.click());
  await assertMarketplaceDirectory('Initial Crafting shortcut');
  await page.locator('#market-category-grid [data-market-category="items"]').evaluate(element => element.click());
  if (await page.locator('#market-items').evaluate(element => element.classList.contains('hidden'))) throw new Error('Items category did not open from the Marketplace directory.');
  await page.locator('#market-items [data-market-filter="all"]').evaluate(element => element.click());
  if (await page.locator('#market-items-catalog').evaluate(element => element.classList.contains('hidden'))) throw new Error('Dedicated items catalog did not open.');
  await page.locator('#market-items-catalog [data-market-back]').evaluate(element => element.click());
  if (await page.locator('#market-items').evaluate(element => element.classList.contains('hidden'))) throw new Error('Items catalog did not return to its parent category.');
  await page.locator('#market-items [data-market-back]').first().evaluate(element => element.click());
  await assertMarketplaceDirectory('Items category back navigation');
  await page.locator('#market-category-grid [data-market-category="vehicles"]').evaluate(element => element.click());
  if (await page.locator('#market-vehicles').evaluate(element => element.classList.contains('hidden'))) throw new Error('Vehicle category did not open from the Marketplace directory.');
  await page.locator('#market-vehicles [data-market-category="vehicle-catalog"]').evaluate(element => element.click());
  if (await page.locator('#vehicle-shop .vehicle-market-link').count() === 0) throw new Error('Vehicle catalog did not render stacked vehicle cards.');
  if (await page.locator('#market-vehicles [data-vehicle-filter]').count() !== 0) throw new Error('Obsolete vehicle subcategory filters remain in the unified vehicle category.');
  await page.waitForFunction(() => { const panel = document.querySelector('#market-vehicle-catalog'); return panel && !panel.classList.contains('hidden'); }, null, { timeout: 3000 }).catch(async () => {
    const state = await page.evaluate(() => ({ marketplace: document.querySelector('#panel-marketplace')?.className, vehicles: document.querySelector('#market-vehicles')?.className, catalog: document.querySelector('#market-vehicle-catalog')?.className, title: document.querySelector('#vehicle-catalog-title')?.textContent }));
    throw new Error('Dedicated vehicle catalog did not open: ' + JSON.stringify(state));
  });
  await page.locator('#market-vehicle-catalog [data-market-back]').evaluate(element => element.click());
  if (await page.locator('#market-vehicles').evaluate(element => element.classList.contains('hidden'))) throw new Error('Vehicle catalog did not return to its parent category.');
  await page.locator('#market-vehicles [data-market-category="trailers-catalog"]').evaluate(element => element.click());
  await page.waitForFunction(() => { const panel = document.querySelector('#market-trailers-catalog'); return panel && !panel.classList.contains('hidden'); }, null, { timeout: 3000 });
  if (await page.locator('#trailer-shop .trailer-market-link').count() === 0) throw new Error('Dedicated trailer catalog did not render stacked trailer cards.');
  await page.locator('#market-trailers-catalog [data-market-back]').evaluate(element => element.click());
  await page.locator('#market-vehicles [data-market-back]').first().evaluate(element => element.click());
  await assertMarketplaceDirectory('Vehicle category back navigation');
  await page.locator('#market-category-grid [data-market-category="machinery"]').evaluate(element => element.click());
  if (await page.locator('#market-machinery').evaluate(element => element.classList.contains('hidden'))) throw new Error('Machinery category did not open from the Marketplace directory.');
  await page.locator('#market-machinery [data-market-category="machinery-catalog"]').evaluate(element => element.click());
  if (await page.locator('#market-machinery-catalog').evaluate(element => element.classList.contains('hidden'))) throw new Error('Dedicated machinery catalog did not open.');
  await page.locator('#market-machinery-catalog [data-market-back]').evaluate(element => element.click());
  if (await page.locator('#market-machinery').evaluate(element => element.classList.contains('hidden'))) throw new Error('Machinery catalog did not return to its parent category.');
  await page.locator('#market-machinery [data-market-back]').first().evaluate(element => element.click());
  await assertMarketplaceDirectory('Machinery category back navigation');
  // Leave Marketplace in a nested state and re-enter through a different subsystem shortcut.
  await page.locator('#market-category-grid [data-market-category="items"]').evaluate(element => element.click());
  await craftingTab.evaluate(element => element.click());
  await marketplaceShortcut.evaluate(element => element.click());
  await assertMarketplaceDirectory('Direct Crafting shortcut after nested navigation');
  // Exercise the shared satellite map engine through the existing Locations navigation.
  await page.locator('[data-open-tab="locations"]').first().evaluate(element => element.click());
  await page.locator('#locations-directory button').first().evaluate(element => element.click());
  await page.locator('#city-home [data-city-open="satellite-map"]').evaluate(element => element.click());
  await page.waitForFunction(() => document.querySelector('#city-satellite-map')?.classList.contains('active'), null, { timeout: 5000 });
  const mapImage = page.locator('[data-satellite-image]');
  if (!(await mapImage.getAttribute('src')).endsWith('satellite_overview01.png')) throw new Error('Satellite map 01 did not load.');
  await page.locator('[data-map-feature="av-buildings-east"]').focus();
  await page.keyboard.press('Enter');
  const mapSearch = page.locator('[data-map-search="true"]');
  if (!(await mapSearch.count())) throw new Error('Generic building areas must expose the existing map-area loot search action.');
  await mapSearch.evaluate(element => element.click());
  await page.waitForFunction(() => document.querySelector('#toast')?.textContent.includes('Map area search at'), null, { timeout: 5000 });
  await page.locator('[data-satellite-map="talladega"]').evaluate(element => element.click());
  if (!(await mapImage.getAttribute('src')).endsWith('satellite_overview02.png')) throw new Error('Talladega map configuration did not switch the source image.');
  if (!(await mapImage.getAttribute('alt')).includes('oval motorsports circuit')) throw new Error('Talladega map alt text was not updated.');
  await page.locator('[data-satellite-layer="fields"]').evaluate(element => { element.checked = false; element.dispatchEvent(new Event('change', { bubbles: true })); });
  if (await page.locator('[data-map-layer="fields"]').count() !== 0) throw new Error('Field overlay visibility did not respond to its layer control.');
  await page.locator('[data-satellite-layer="fields"]').evaluate(element => { element.checked = true; element.dispatchEvent(new Event('change', { bubbles: true })); });
  if (await page.locator('[data-map-layer="fields"]').count() === 0) throw new Error('Field overlay did not return when its layer was re-enabled.');
  const mapStage = page.locator('[data-satellite-stage]');
  await page.locator('[data-satellite-zoom="in"]').evaluate(element => element.click());
  if (!(await mapStage.getAttribute('style')).includes('scale(1.25)')) throw new Error('Satellite map zoom control did not scale the map stage.');
  await page.locator('[data-satellite-zoom="reset"]').evaluate(element => element.click());
  if (!(await mapStage.getAttribute('style')).includes('scale(1)')) throw new Error('Satellite map reset did not restore the default zoom.');
  await page.locator('[data-satellite-map="transylvania"]').evaluate(element => element.click());
  if (!(await mapImage.getAttribute('src')).endsWith('satellite_overview05.png')) throw new Error('Transylvania map configuration did not switch the source image.');
  await page.locator('[data-satellite-map="talladega"]').click();
  await page.locator('[data-map-feature="tal-track"]').focus();
  await page.keyboard.press('Enter');
  if (!(await page.locator('[data-satellite-selection]').innerText()).includes('Racing circuit')) throw new Error('Keyboard selection did not activate the generic Talladega track feature.');
  await page.waitForFunction(() => document.querySelector('#panel-car-racing')?.classList.contains('active') && document.querySelector('#car-racing-workspace') && !document.querySelector('#car-racing-workspace').classList.contains('hidden'), null, { timeout: 5000 });
  if (!(await page.locator('#car-racing-workspace').innerText()).includes('Talladega Superspeedway')) throw new Error('Talladega map selection did not open the existing racing entry for the mapped circuit.');

  const artwork = await page.evaluate(async () => {
    const paths = [
      '/assets/catalog/phone-basic.webp',
      '/assets/catalog/premium-phone.webp',
    ];
    return Promise.all(paths.map(src => new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve({src, ok: image.naturalWidth > 0 && image.naturalHeight > 0});
      image.onerror = () => resolve({src, ok: false});
      image.src = src;
    })));
  });
  if (artwork.some(item => !item.ok)) throw new Error('One or more supported WebP catalog images failed to load: ' + JSON.stringify(artwork));
  if (errors.length) throw new Error('Browser console errors: ' + errors.join(' | '));
  console.log(JSON.stringify({ ok: true, status: response.status(), title, bodyCharacters: bodyText.length, consoleErrors: errors.length }, null, 2));
} finally {
  if (browser) await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
