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
