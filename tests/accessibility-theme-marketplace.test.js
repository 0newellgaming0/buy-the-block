import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DEFAULT_SETTINGS} from '../src/core/settings.js';

const read=path=>readFile(new URL(path,import.meta.url),'utf8');

test('visual accessibility settings persist font scale, color-vision profile and selected theme color',async()=>{
 const settings=await read('../src/core/settings.js');
 const app=await read('../src/app.js');
 const css=await read('../styles.css');
 assert.equal(DEFAULT_SETTINGS.fontScale,100);
 assert.equal(DEFAULT_SETTINGS.colorVision,'none');
 assert.equal(DEFAULT_SETTINGS.themeColor,'#b5e48c');
 for(const key of ['fontScale','colorVision','themeColor'])assert.match(settings,new RegExp(key));
 assert.match(app,/data-setting-value="fontScale"/);
 assert.match(app,/data-setting-value="colorVision"/);
 assert.match(app,/data-setting-value="themeColor"/);
 assert.match(app,/document\.documentElement\.style\.setProperty\('--green',themeColor\)/);
 assert.match(app,/document\.documentElement\.style\.setProperty\('--green2'/);
 assert.match(app,/engine\.state\.settings\[key\]=value;engine\.persist\(\)/);
 assert.match(css,/\.pref-color-vision-protanopia/);
 assert.match(css,/\.pref-color-vision-deuteranopia/);
 assert.match(css,/\.pref-color-vision-tritanopia/);
 assert.match(css,/--font-scale/);
});

test('items and supplies use stacked category cards instead of a category dropdown',async()=>{
 const html=await read('../index.html');
 assert.match(html,/class="market-stacked-categories" aria-label="Items and supplies categories"/);
 assert.match(html,/data-market-filter="protection"/);
 assert.match(html,/data-market-filter="materials"/);
 assert.match(html,/data-market-filter="medical"/);
 assert.doesNotMatch(html,/id="market-category-select"/);
});

test('vehicle market has separate cars, trucks, trailers, machinery and implements entry cards',async()=>{
 const html=await read('../index.html');
 const app=await read('../src/app.js');
 for(const category of ['cars','trucks','trailers'])assert.match(html,new RegExp('data-vehicle-filter="'+category+'"'));
 assert.match(html,/data-market-category="machinery-catalog"/);
 assert.match(html,/data-market-category="implements-catalog"/);
 assert.match(app,/function vehicleMarketClass/);
 assert.match(app,/data-vehicle-class="\$\{vehicleMarketClass\(v\)\}"/);
 assert.match(app,/data-machinery-kind=/);
});

test('machinery item profile owns the dedicated view and purchase action without a review step',async()=>{
 const app=await read('../src/app.js');
 assert.match(app,/function renderMachineryProfile/);
 assert.match(app,/data-action="buyMachinery"/);
 assert.doesNotMatch(app,/data-machinery-purchase-review/);
 assert.doesNotMatch(app,/renderMachineryPurchasePage/);
});

test('marketplace root directory uses stacked category cards with visible gameplay effects',async()=>{
 const html=await read('../index.html');
 const start=html.indexOf('id="market-category-grid"');
 const end=html.indexOf('id="market-items"',start);
 const directory=html.slice(start,end);
 assert.match(directory,/id="market-category-grid"/);assert.match(directory,/class="stacked-link-card"/);
 for(const category of ['items','vehicles','machinery','weapons','specialty'])assert.match(directory,new RegExp('data-market-category="'+category+'"'));
 assert.match(directory,/Effects include/);
});test('machinery profile is the dedicated view and purchase page without an intermediate review',async()=>{
 const app=await read('../src/app.js');
 assert.match(app,/function renderMachineryProfile/);
 assert.match(app,/data-action="buyMachinery"/);
 assert.doesNotMatch(app,/data-machinery-purchase-review|renderMachineryPurchasePage/);
});

test('marketplace root directory uses stacked category cards with visible gameplay effects',async()=>{
 const html=await read('../index.html');
 const start=html.indexOf('id="market-category-grid"');
 const end=html.indexOf('id="market-items"',start);
 const directory=html.slice(start,end);
 assert.match(directory,/id="market-category-grid"/);assert.match(directory,/class="stacked-link-card"/);
 for(const category of ['items','vehicles','machinery','weapons','specialty'])assert.match(directory,new RegExp('data-market-category="'+category+'"'));
 assert.match(directory,/Effects include/);
});
