import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createInitialState} from '../src/core/state.js';
import {purchaseSpecialtyItem,SPECIALTY_ITEMS} from '../src/systems/specialty-store.js';

const read=path=>readFile(new URL(path,import.meta.url),'utf8');

test('specialty and limited inventory is a single marketplace directory category',async()=>{
 const html=await read('../index.html');
 assert.match(html,/data-market-category="specialty"/);
 assert.match(html,/<div class="market-category-page hidden" id="market-specialty">/);
 assert.match(html,/id="specialty-store"/);
 assert.match(html,/data-market-back/);
 assert.match(html,/id="monthly-promo-code"/);
});

test('inventory and specialty listings use the shared marketplace card and image structure',async()=>{
 const app=await read('../src/app.js');
 const css=await read('../styles.css');
 assert.match(app,/market-card inventory-market-card/);
 assert.match(app,/market-card specialty-market-card/);
 assert.match(app,/data-item-profile="\$\{item\.itemId\}"/);
 assert.match(app,/data-vehicle-profile="\$\{item\.vehicle\.id\}"/);
 assert.match(css,/\.market-card-icon:has\(\.catalog-icon-wrap\)\{[^}]*aspect-ratio:1\/1/);
 assert.match(css,/\.inventory-market-card \.market-card-icon\{[^}]*aspect-ratio:1\/1/);
});

test('emoji-backed catalog items use the supplied wooden crate artwork instead of emoji images',async()=>{
 const app=await read('../src/app.js');
 const catalog=await read('../src/content/catalogs/rpg.js');
 assert.match(app,/item\?\.iconEmoji\?'\/assets\/forestry-lumber\/store_woodenCrate04\.png'/);
 assert.match(catalog,/id:'packaging',image:'\/assets\/forestry-lumber\/store_woodenCrate04\.png'/);
 assert.doesNotMatch(app,/catalog-icon-emoji/);
});

test('specialty vehicles use supplied raster store artwork and preserve it in owned records',async()=>{
 const source=await read('../src/systems/specialty-store.js');
 assert.ok(SPECIALTY_ITEMS.filter(x=>x.type==='vehicle').every(x=>/\/assets\/road-vehicles\/store_[^/]+\.png$/.test(x.image)));
 assert.doesNotMatch(source,/\.svg(?:#|['"])/i);
 const s=createInitialState();s.player.busTokens=100;s.player.progression.level=99;
 purchaseSpecialtyItem(s,'armored-sedan');
 const owned=s.vehicles.owned.find(x=>x.id==='specialty-armored-sedan');
 assert.equal(owned.image,SPECIALTY_ITEMS.find(x=>x.id==='armored-sedan').image);
});

test('vehicle profile click route resolves owned and specialty vehicles without an undefined state reference',async()=>{
 const app=await read('../src/app.js');
 const start=app.indexOf("const vehicleProfile=event.target.closest('[data-vehicle-profile]')");
 const end=app.indexOf("const vehicleCustomize=",start);
 assert.ok(start>=0&&end>start,'vehicle profile click handler exists');
 const handler=app.slice(start,end);
 assert.match(handler,/engine\.state\.vehicles\.owned\.find/);
 assert.match(handler,/SPECIALTY_ITEMS\.find/);
 assert.doesNotMatch(handler,/\bs\.vehicles\.owned/);
 assert.match(handler,/itemProfileReturnCategory='market-'\+\(specialtyVehicle\?'specialty':'vehicles'\)/);
 assert.match(handler,/data-action="purchaseSpecialtyItem"/);
});

test('PNG grid cards have explicit square image frames and eagerly load the same source used by profiles',async()=>{
 const app=await read('../src/app.js');
 const css=await read('../styles.css');
 assert.match(app,/loading="eager" decoding="async" fetchpriority="high"/);
 assert.match(css,/\.market-grid \.market-card-icon:has\(> \.catalog-icon-wrap\)\{[^}]*aspect-ratio:1\/1/);
 assert.match(css,/\.market-grid \.market-card-icon > \.catalog-icon-wrap > \.catalog-item-image\{[^}]*object-fit:contain/);
});
test('salvaged metal uses the three supplied scrap pallet images in grid and dedicated profiles',async()=>{
 const catalog=await read('../src/content/catalogs/rpg.js');
 const app=await read('../src/app.js');
 for(const file of ['store_scrapPallet.png','store_scrapPallet1.png','store_scrapPallet2.png'])assert.ok(catalog.includes(file),file+' is mapped');
 assert.match(catalog,/id:'scrap-metal'[^\n]*images:\[/);
 assert.match(app,/catalog-icon-wrap-multi/);
 assert.match(app,/assetProfileHero\(item/);
});
test('Grandmas House uses the supplied rental property artwork',async()=>{
 const property=await read('../src/systems/property.js');
 assert.match(property,/id:'grandmas-house'[^\n]*image:'\/assets\/property-housing\/store_rentalProperty01\.png'/);
});
test('forestry cards hide source filenames and open dedicated purchase or installation profiles',async()=>{
 const app=await read('../src/app.js');
 const start=app.indexOf('function renderForestry(s)');
 const end=app.indexOf('\nfunction ',start+20);
 const block=app.slice(start,end>start?end:app.length);
 assert.match(block,/data-forestry-asset-profile/);
 assert.doesNotMatch(block,/esc\(asset\.file\)/);
 assert.match(app,/data-forestry-asset-back/);
 assert.match(app,/activeForestryAssetProfileId\)\{const asset=FORESTRY_ASSETS/);
});

test('business directory uses stacked category links and category-specific business cards',async()=>{
 const app=await read('../src/app.js');
 assert.match(app,/function renderBusinessDirectory\(s\)/);
 assert.match(app,/business-category-directory/);
 assert.match(app,/data-business-category=/);
 assert.match(app,/business-item-directory/);
 assert.match(app,/data-business-category-back/);
 assert.match(app,/data-business-profile=/);
 assert.match(app,/categoryOf=b=>b\.investmentProperty\?'Investment properties'/);
});
test('canonical image request list identifies separate salvage items and verified business artwork',async()=>{
 const list=await read('../docs/development/STORE_IMAGE_REQUEST_LIST_1.2.51.md');
 for(const value of ['salvaged-steel-pallet','salvaged-mixed-metal-pallet','salvaged-metal-offcuts-pallet','store_toolBox.png','store_bank.png','store_pharmacy.png'])assert.ok(list.includes(value),value);
 assert.match(list,/old generic Salvaged Metal Bundle/);
 assert.ok(list.includes('store_smallGroceryStore.png'));
 assert.ok(list.includes('store_ironFactory.png'));
 assert.ok(list.includes('store_company01_PLACE.png'));
 assert.ok(list.includes('store_warehouseShop.png'));
 assert.ok(list.includes('store_sawmillUS.png'));
});
