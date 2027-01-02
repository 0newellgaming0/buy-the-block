import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(path,import.meta.url),'utf8');

test('every direct Marketplace entry restores the root directory before showing the panel',async()=>{
 const app=await read('../src/app.js');
 assert.match(app,/const openTab=event\.target\.closest\('\[data-open-tab\]'\);if\(openTab\)\{if\(openTab\.dataset\.openTab==='marketplace'\)showMarketplaceDirectory\(\);showTab\(openTab\.dataset\.openTab\);/);
});

test('direct Marketplace shortcuts reset nested navigation before opening the panel',async()=>{
 const app=await read('../src/app.js');
 assert.ok(app.includes("const openTab=event.target.closest('[data-open-tab]');if(openTab){if(openTab.dataset.openTab==='marketplace')showMarketplaceDirectory();showTab(openTab.dataset.openTab);"));
});

test('primary Marketplace tab route also clears nested navigation state',async()=>{
 const app=await read('../src/app.js');
 assert.ok(app.includes("const tab=event.target.closest('[data-tab]');if(tab){if(tab.dataset.tab==='marketplace')showMarketplaceDirectory();showTab(tab.dataset.tab);"));
});

test('all Marketplace category pages are sibling destinations in the DOM',async()=>{
 const html=await read('../index.html');
 const start=html.indexOf('id="panel-marketplace"'),end=html.indexOf('id="panel-inventory"',start);
 assert.ok(start>=0&&end>start,'Marketplace panel bounds exist');
 const section=html.slice(start,end),stack=[],parents=[];
 for(const match of section.matchAll(/<[^>]+>/g)){
  const tag=match[0];
  if(tag.startsWith('</div')){stack.pop();continue;}
  if(!tag.startsWith('<div'))continue;
  const id=tag.match(/id="([^"]+)"/)?.[1];
  if(id&&id.startsWith('market-')&&tag.includes('market-category-page'))parents.push(stack.at(-1)||null);
  stack.push(id||null);
 }
 assert.ok(parents.length>=9,'Marketplace category destinations are present, including the dedicated trailer catalog');
 assert.equal(new Set(parents).size,1,'Marketplace category pages must not be nested under another category page');
});

test('catalog back links restore their parent marketplace category',async()=>{
 const html=await read('../index.html');
 const app=await read('../src/app.js');
 assert.ok(html.includes('data-market-back="items">Back to item categories'));
 assert.ok(html.includes('data-market-back="vehicles"'));
 assert.equal((html.match(/data-market-back="machinery"/g)||[]).length,2);
 assert.ok(app.includes("const marketBack=event.target.closest('[data-market-back]');if(marketBack){if(marketBack.dataset.marketBack)showMarketplaceCategory(marketBack.dataset.marketBack);else showMarketplaceDirectory();return;}"));
});

test('machinery category navigation wrapper closes before catalog destination pages',async()=>{
 const html=await read('../index.html');
 const start=html.indexOf('id="market-machinery"'),end=html.lastIndexOf('<div class="market-category-page hidden" id="market-machinery-catalog"',html.indexOf('id="market-machinery-catalog"',start));
 assert.ok(start>=0&&end>start);
 const section=html.slice(start,end);
 assert.match(section,/data-market-category="machinery-catalog"/);
 assert.match(section,/data-market-category="implements-catalog"/);
 assert.ok(section.endsWith('</div></div>'),'machinery category closes both the navigation stack and its page wrapper');
});
test('marketplace category landing pages contain navigation cards only',async()=>{
 const html=await read('../index.html');
 const section=id=>{const start=html.indexOf('id="'+id+'"');assert.ok(start>=0,id+' exists');const next=html.indexOf('<div class="market-category-page hidden"',start+1);return html.slice(start,next<0?html.length:next);};
 const items=section('market-items'),vehicles=section('market-vehicles'),machinery=section('market-machinery');
 assert.match(items,/class="market-stacked-categories"/);
 assert.doesNotMatch(items,/id="item-shop"/);
 assert.doesNotMatch(vehicles,/id="vehicle-shop"|id="trailer-shop"|id="owned-vehicles"/);
 assert.doesNotMatch(machinery,/id="machinery-market-list"|machinery-market-environment/);
});

test('vehicle, item, machinery and implements listings have separate catalog destinations',async()=>{
 const html=await read('../index.html');
 for(const id of ['market-items-catalog','market-vehicle-catalog','market-trailers-catalog','market-machinery-catalog','market-implements-catalog'])assert.match(html,new RegExp('id="'+id+'"'));
 const app=await read('../src/app.js');
 assert.match(app,/renderMarketPage\('vehicles'/);
 assert.match(app,/renderMarketPage\('trailers'/);
 assert.match(app,/showMarketplaceCategory\('items-catalog'\)/);
 assert.match(app,/renderMachineryMarket\(engine\.state,'machinery'\)/);
 assert.match(app,/renderMachineryMarket\(engine\.state,'implements'\)/);
});

test('owned player vehicles are rendered only in Inventory and Equipment',async()=>{
 const html=await read('../index.html');
 assert.equal((html.match(/id="owned-vehicles"/g)||[]).length,1);
 const inventory=html.slice(html.indexOf('id="panel-inventory"'),html.indexOf('id="panel-crafting"'));
 assert.match(inventory,/id="owned-vehicles"/);
 const marketplace=html.slice(html.indexOf('id="panel-marketplace"'),html.indexOf('id="panel-inventory"'));
 assert.doesNotMatch(marketplace,/id="owned-vehicles"/);
});

test('stacked marketplace navigation uses existing image assets, not generated icon glyphs',async()=>{
 const html=await read('../index.html');
 const start=html.indexOf('id="market-category-grid"'),end=html.indexOf('id="market-items"');
 const root=html.slice(start,end);
 assert.ok(root.includes('assets/road-vehicles/store_camaro.png'));
 assert.ok(root.includes('assets/machinery/store_fellerBuncher843L.png'));
 assert.ok(root.includes('assets/items/ar15-rifle.webp'));
 assert.doesNotMatch(root,/<span class="stacked-link-art">[^<]/);
 for(const src of [...html.matchAll(/<span class="stacked-link-art"><img src="([^"]+)"/g)].map(x=>x[1]))assert.ok(src.startsWith('assets/'),'navigation artwork uses repository assets');
});

test('machinery profiles own the purchase action without an intermediate review page',async()=>{
 const app=await read('../src/app.js');
 assert.match(app,/function renderMachineryProfile\(/);
 assert.match(app,/data-action="buyMachinery"/);
 assert.doesNotMatch(app,/data-machinery-purchase-review/);
});

test('in-game Wiki documents the 1.2.78 marketplace navigation and inventory rules',async()=>{
 const [market,inventory,vehicles]=await Promise.all([read('../wiki/guides/item-market.html'),read('../wiki/guides/inventory.html'),read('../wiki/guides/vehicles.html')]);
 assert.match(market,/Marketplace navigation · 1\.2\.78/);
 assert.match(market,/no extra purchase-review screen/);
 assert.match(inventory,/owned player vehicles appear in the Vehicles &amp; Equipment card in Inventory &amp; Equipment/);
 assert.match(vehicles,/Cement factories, oil plants, refineries, stone crushers and similar production facilities remain businesses/);
 assert.match(vehicles,/Cars, trucks &amp; bikes/);
 assert.match(market,/Trailers &amp; cargo attachments open their own dedicated catalog/);
 for(const page of [market,inventory,vehicles])assert.match(page,/Version 1\.2\.78/);
});


test('cars, trucks, motorcycles and bicycles share one vehicle catalog with no empty Trucks destination',async()=>{
 const html=await read('../index.html');
 const category=html.slice(html.indexOf('id="market-vehicles"'),html.indexOf('id="market-vehicle-catalog"'));
 assert.match(category,/Cars, trucks &amp; bikes|Cars, trucks & bikes/);
 assert.match(category,/data-market-category="vehicle-catalog"/);
 assert.doesNotMatch(category,/data-vehicle-filter="trucks"|<strong>Trucks<\/strong>/);
 const app=await read('../src/app.js');
 assert.match(app,/function vehicleMarketClass\(\)\{return 'vehicles';\}/);
 assert.match(app,/class="stacked-link-card vehicle-market-link"/);
});

test('vehicle and trailer listings are separate stacked catalogs, not appended sections',async()=>{
 const html=await read('../index.html');
 const vehicle=html.slice(html.indexOf('id="market-vehicle-catalog"'),html.indexOf('id="market-trailers-catalog"'));
 const trailers=html.slice(html.indexOf('id="market-trailers-catalog"'),html.indexOf('id="market-machinery"'));
 assert.match(vehicle,/id="vehicle-shop" class="stacked-link-list vehicle-market-list"/);
 assert.doesNotMatch(vehicle,/trailer-shop|Trailers & cargo attachments/);
 assert.match(trailers,/id="trailer-shop" class="stacked-link-list trailer-market-list"/);
 const app=await read('../src/app.js');
 assert.match(app,/renderMarketPage\('trailers',[\s\S]*?'trailer-shop'/);
 assert.doesNotMatch(app,/\$\('trailer-shop'\)\.innerHTML/);
});
