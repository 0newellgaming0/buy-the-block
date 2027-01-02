import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {buyForestryEquipment} from '../src/systems/forestry.js';
import {MACHINERY_ASSETS,INDUSTRIAL_ASSETS,UPLOADED_GAMEPLAY_ASSETS} from '../src/content/catalogs/uploaded-assets.js';
import {TRAILER_CATALOG} from '../src/systems/vehicles.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('machinery marketplace is populated when the player opens its category and refreshed with game state',()=>{
 const start=app.indexOf('function showMarketplaceCategory');
 const end=app.indexOf('function showSubsystemPage',start);
 assert.ok(start>=0&&end>start);
 assert.match(app.slice(start,end),/if\(category==='machinery-catalog'\)renderMachineryMarket\(engine\.state,'machinery'\)/);
 const renderStart=app.indexOf('function render(){');
 const renderEnd=app.indexOf('\nfunction ',renderStart+20);
 assert.ok(renderStart>=0&&renderEnd>renderStart);
 assert.match(app.slice(renderStart,renderEnd),/renderMachineryMarket\(s\)/);
 assert.match(html,/id="market-machinery"/);
 assert.match(html,/id="market-machinery-catalog"/);
 assert.match(html,/id="machinery-market-list"/);
});

test('marketplace machinery cards use the complete uploaded work-equipment catalog',()=>{
 const start=app.indexOf('function renderMachineryMarket');
 const end=app.indexOf('function renderMachineryProfile',start);
 assert.ok(start>=0&&end>start);
 const renderer=app.slice(start,end);
 assert.match(renderer,/\[\.\.\.MACHINERY_ASSETS\]/);
 assert.match(renderer,/class="stacked-link-list machinery-market-list"/);
 assert.match(renderer,/class="stacked-link-card machinery-market-link"/);
 assert.match(renderer,/data-item-profile=/);
 assert.match(renderer,/machineryListing/);
 assert.match(renderer,/listing\.kind/);
 assert.doesNotMatch(renderer,/Player work equipment|Industrial facility equipment/,'each listing uses its actual machinery class');
 assert.doesNotMatch(renderer,/Forestry work machine|Industrial work machine|Forestry machinery for/);
 assert.doesNotMatch(renderer,/data-action="buyForestryEquipment"/,'purchase actions belong on the dedicated item profile');
 assert.match(renderer,/catalogIcon\(\{name:asset\.name,image:asset\.path\}\)/);
 assert.ok(MACHINERY_ASSETS.some(x=>x.folder==='machinery'));
 assert.ok(MACHINERY_ASSETS.some(x=>x.folder==='forestry-lumber'));
 assert.ok(MACHINERY_ASSETS.some(x=>x.folder==='industrial-construction'));
});

test('all uploaded trailer assets are ordinary asset-backed trailer listings, not one special case',()=>{
 const assets=UPLOADED_GAMEPLAY_ASSETS.filter(asset=>['machinery','industrial-construction','road-vehicles'].includes(asset.folder)&&/trailer|flatbed|steelDropDeck/i.test(asset.file));
 assert.ok(assets.length>=10,'at least ten supplied trailer assets are present');
 assert.ok(TRAILER_CATALOG.length>=10,'marketplace exposes all supplied trailer listings');
 for(const asset of assets){
  assert.ok(TRAILER_CATALOG.some(row=>row.assetId===asset.id&&row.image===asset.path),asset.file+' has a matching listing');
 }
 const steel=TRAILER_CATALOG.find(x=>x.id==='steel-drop-deck-trailer');
 assert.ok(steel);
 assert.ok(TRAILER_CATALOG.indexOf(steel)>=0);
 assert.equal(TRAILER_CATALOG.length,assets.length);
});

test('trailers and cargo attachments are listed only in the dedicated trailer catalog',()=>{
 assert.ok(MACHINERY_ASSETS.every(asset=>!/trailer|flatbed|steelDropDeck/i.test(asset.file)),'transport attachments are excluded from machinery and implements');
 assert.match(html,/id="market-trailers-catalog"/);
 assert.match(html,/id="trailer-shop" class="stacked-link-list trailer-market-list"/);
 const vehicle=html.slice(html.indexOf('id="market-vehicle-catalog"'),html.indexOf('id="market-trailers-catalog"'));
 assert.doesNotMatch(vehicle,/trailer-shop|Trailers & cargo attachments/);
});

test('steel drop-deck is not the sole trailer marketplace listing',()=>{
 assert.ok(TRAILER_CATALOG.some(x=>x.id==='utility-trailer'));
 assert.ok(TRAILER_CATALOG.some(x=>x.id==='semi-trailer'));
 assert.ok(TRAILER_CATALOG.some(x=>x.id==='wilson-car-trailer'));
 assert.ok(TRAILER_CATALOG.some(x=>x.id==='steel-drop-deck-trailer'));
});


test('forestry and machinery-directory equipment share one purchase path while industrial assets retain facility ownership',()=>{
 const forestry=readFileSync(new URL('../src/systems/forestry.js',import.meta.url),'utf8');
 const start=forestry.indexOf('export function buyForestryEquipment');
 const end=forestry.indexOf('\nfunction siteEquipmentProfile',start);
 assert.ok(start>=0&&end>start);
 const purchase=forestry.slice(start,end);
 assert.match(purchase,/FORESTRY_WORK_EQUIPMENT\.find/);
 assert.match(forestry,/FORESTRY_WORK_EQUIPMENT=Object\.freeze\(MACHINERY_ASSETS\.filter/);
 assert.doesNotMatch(purchase,/sawmill/i,'building artwork is excluded from machinery purchases');
 assert.match(purchase,/f\.equipment\.push\(\{assetId,ownedAt:Date\.now\(\)\}\)/);
 const folders=new Set(MACHINERY_ASSETS.map(x=>x.folder));
 for(const folder of ['machinery','forestry-lumber','industrial-construction'])assert.ok(folders.has(folder),folder+' source folder is represented');
 for(const asset of MACHINERY_ASSETS)assert.ok(existsSync(resolve(process.cwd(),(asset.path.startsWith('/')?asset.path.slice(1):asset.path))),asset.path+' resolves to original artwork');
 const state={player:{progression:{level:99},cash:100000,bank:0},inventory:{items:[]},events:[],ledger:[],assets:[],settings:{}};
 const asset=MACHINERY_ASSETS.find(x=>x.folder==='forestry-lumber'&&!/sawmill/i.test(x.file));
 const result=buyForestryEquipment(state,asset.id);
 assert.match(result,/purchased/i);
 assert.ok(state.forestry.equipment.some(x=>x.assetId===asset.id),'purchase is persisted in owned equipment');
 assert.throws(()=>buyForestryEquipment(state,asset.id),/already own/i);
});


test('marketplace categories use navigation cards and the dedicated machinery profile owns purchase controls',()=>{
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(css,/\.market-grid\{grid-template-columns:minmax\(0,1fr\)!important;\}/);
 assert.match(css,/\.machinery-market-grid/);
 assert.match(app,/function machineryListing\(asset,s\)/);
 assert.match(app,/function renderMachineryProfile\(/);
 const profile=app.slice(app.indexOf('function renderMachineryProfile('),app.indexOf('function renderExpansion',app.indexOf('function renderMachineryProfile(')));
 assert.match(profile,/data-action="buyMachinery"/);
 assert.match(profile,/data-action="buyIndustrialEquipment"/);
 assert.doesNotMatch(app,/data-machinery-purchase-review/);
 assert.doesNotMatch(app,/renderMachineryPurchasePage/);
 assert.match(html,/id="market-machinery-catalog"/);
 assert.match(html,/id="market-implements-catalog"/);
});
