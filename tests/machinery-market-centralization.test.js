import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MACHINERY_ASSETS,PRODUCTION_FACTORY_ASSETS,INDUSTRIAL_BUSINESS_LISTINGS} from '../src/content/catalogs/uploaded-assets.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const catalog=readFileSync(new URL('../src/content/catalogs/uploaded-assets.js',import.meta.url),'utf8');

test('industrial business profiles link to the machinery market instead of offering machine purchases',()=>{
 const start=app.indexOf('function renderBusinessFixtures');
 const end=app.indexOf('const recipes=businessProductionRecipes(def)',start);
 assert.ok(start>=0&&end>start,'business fixture renderer exists');
 const businessProfile=app.slice(start,end);
 assert.match(businessProfile,/data-open-machinery-market/);
 assert.match(businessProfile,/!machinePattern\.test\(asset\.file\)/);
});

test('the dedicated Items Market machinery page owns industrial machinery purchase controls',()=>{
 const start=app.indexOf('function renderMachineryMarket');
 const end=app.indexOf('function renderExpansion',start);
 assert.ok(start>=0&&end>start,'machinery market renderer exists');
 const market=app.slice(start,end);
 assert.match(market,/\[\.\.\.MACHINERY_ASSETS\]/);
 assert.match(app,/data-action="buyIndustrialEquipment"/);
 assert.match(app,/data-action="buyMachinery"/);
 assert.match(market,/stacked-link-list machinery-market-list/);
 assert.match(market,/stacked-link-card machinery-market-link/);
 assert.match(market,/data-item-profile=/);
 assert.doesNotMatch(market,/market-card machinery-market-card/);
 assert.match(app,/function renderMachineryProfile\(/);
 assert.doesNotMatch(app,/data-machinery-purchase-review/,'no redundant purchase-review step remains');
 assert.match(app,/data-action="buyMachinery"/,'dedicated machinery profile contains player purchase action');
 assert.match(app,/data-action="buyIndustrialEquipment"/,'facility purchase remains available on the dedicated profile');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/id="item-profile-page"/,'machinery view and purchase share the dedicated item profile host');
 assert.doesNotMatch(html,/machinery-purchase-page/,'no intermediate machinery purchase page remains');
 assert.match(app,/asset\.folder==='machinery'/);
});

test('machinery catalog includes player machines and facility machinery but excludes production factories',()=>{
 assert.match(catalog,/FORESTRY_MACHINE_FILE/);
 assert.match(catalog,/INDUSTRIAL_MACHINE_FILE/);
 assert.ok(MACHINERY_ASSETS.some(x=>x.folder==='forestry-lumber'));
 assert.ok(MACHINERY_ASSETS.some(x=>x.folder==='industrial-construction'));
 assert.equal(MACHINERY_ASSETS.some(x=>['commercial-property-business-locations','property-housing','road-vehicles','tools-furniture-auto-parts'].includes(x.folder)),false);
 assert.equal(MACHINERY_ASSETS.some(x=>/trailer|flatbed|steelDropDeck/i.test(x.file)),false,'trailers and cargo attachments belong only in their dedicated catalog');
 assert.equal(MACHINERY_ASSETS.some(x=>/electricBox|electricConnection|electricalOutside|electricityHouse|waterTank|garageContractor|trailerHouse|yamahaTrailer/i.test(x.file)),false);
});

test('production factories are excluded from machinery and remain dedicated business listings',()=>{
 const factoryFiles=['store_cementFactory.png','store_ironFactory.png','store_oilPlantAS.png','store_oilPlantUS.png','store_refinery.png','store_stoneCrusher.png','store_debrisCrusher.png','store_stoneQuarry.png'];
 for(const file of factoryFiles){
  const asset=PRODUCTION_FACTORY_ASSETS.find(x=>x.file===file);assert.ok(asset,file+' is classified as a production factory');
  assert.equal(MACHINERY_ASSETS.some(x=>x.id===asset.id),false,file+' is not work equipment');
  assert.ok(INDUSTRIAL_BUSINESS_LISTINGS.some(x=>x.assetId===asset.id&&x.productionType),file+' has a production business listing');
 }
});

test('factories and the residential Wood Planer are excluded from machinery listings',()=>{
 assert.equal(MACHINERY_ASSETS.some(x=>/cementFactory|oilPlant|refinery|stoneCrusher|debrisCrusher|sawmill/i.test(x.file)),false);
 assert.equal(MACHINERY_ASSETS.some(x=>x.file==='store_tableSaw_PREFAB.png'),false);
 assert.ok(BUSINESS_LISTINGS.some(x=>x.id==='newell-sawmill'),'Lumber Mill remains a business');
 assert.ok(BUSINESS_LISTINGS.some(x=>/cement/i.test(x.name)),'cement production remains in Businesses and Factories');
});
