import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInitialState} from '../src/core/state.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';
import {COMMERCIAL_LOCATION_ASSETS} from '../src/content/catalogs/uploaded-assets.js';
import {generateMission} from '../src/systems/missions.js';
import {startBusinessProduction,collectBusinessProduction,businessProductionRecipes} from '../src/systems/production.js';
import {buyBusinessAsset} from '../src/systems/businesses.js';

test('bulk orders use merchandise, appropriate business requesters and retail fulfillment locations',()=>{
 const state=createInitialState();
 const mission=generateMission(state,{context:'bulk_order',random:()=>0,now:1000});
 assert.match(mission.summary,/bulk order for \d+ fresh produce crate(?:s)?/);
 assert.match(mission.summary,/Cornerstone Grocery|The Farmers Market|The Wholesale Club|The Fish Market/);
 assert.doesNotMatch(mission.summary,/vendor shift|Electronics Counter|Tutor/i);
 assert.match(mission.summary,/Sealed Cases/);
 assert.match(mission.summary,/Night Dust/,'bulk orders also request a sellable underground product');
 assert.ok(['Manager','Owner','Shopkeeper','Vendor','Organizer','Coordinator','Market'].includes(mission.requesterTitle));
});

test('four dealership-named assets are production factories and dealership04 is the vehicle dealer',()=>{
 const expected=[
  ['store_dealership.png','factory-smuckers','smuckers'],
  ['store_dealership01.png','factory-jif-peanut-butter','jif-peanut-butter'],
  ['store_dealership02.png','factory-smart-glass','smart-glass'],
  ['store_dealership03.png','factory-folgers-coffee','folgers-coffee']
 ];
 for(const [file,id,type] of expected){
  const asset=COMMERCIAL_LOCATION_ASSETS.find(x=>x.file===file);
  const listing=BUSINESS_LISTINGS.find(x=>x.id===id);
  assert.ok(asset,file+' asset exists');
  assert.equal(listing?.assetId,asset.id);
  assert.equal(listing?.productionType,type);
  assert.ok(businessProductionRecipes(listing).length>0);
 }
 const dealerAsset=COMMERCIAL_LOCATION_ASSETS.find(x=>x.file==='store_dealership04.png');
 const dealer=BUSINESS_LISTINGS.find(x=>x.assetId===dealerAsset?.id);
 assert.equal(dealer?.name,'Vehicle Dealership');
 assert.equal(dealer?.price,85000);
 assert.equal(dealer?.image,dealerAsset.path);
 assert.equal(BUSINESS_LISTINGS.some(x=>x.assetId===COMMERCIAL_LOCATION_ASSETS.find(a=>a.file==='store_dealership.png')?.id&&x.id!=='factory-smuckers'),false);
});

test('Newell Lumber Mill is a production factory with a multi-output recipe and no forestry-page purchase state',()=>{
 const definition=BUSINESS_LISTINGS.find(x=>x.id==='newell-sawmill');
 assert.equal(definition?.productionType,'lumber');
 const recipe=businessProductionRecipes(definition)[0];
 assert.ok(recipe.outputs);
 assert.deepEqual(recipe.outputs,{'wood-planks':4,'wood-boards':3,firewood:1});
 const state=createInitialState();state.player.cash=1000000;state.player.progression.level=99;
 buyBusinessAsset(state,'newell-sawmill');
 assert.ok(state.businessAssets.some(x=>x.id==='newell-sawmill'));
 assert.equal(state.forestry.lumberMill,undefined,'commercial ownership belongs to the business portfolio, not Forestry');
 state.inventory.items=[{id:'wood-logs',qty:2}];
 assert.match(startBusinessProduction(state,'newell-sawmill',recipe.id,{now:1000}),/started/);
 assert.match(collectBusinessProduction(state,'newell-sawmill',{now:1000+recipe.seconds*1000+1}),/Finished wood planks/i);
 assert.equal(state.inventory.items.find(x=>x.id==='wood-planks')?.qty,4);
 assert.equal(state.inventory.items.find(x=>x.id==='wood-boards')?.qty,3);
 assert.equal(state.inventory.items.find(x=>x.id==='firewood')?.qty,1);
});
test('each branded factory can manufacture and collect its own finished product',()=>{
 const expected=[
  ['factory-smuckers','smuckers-jam-jar'],
  ['factory-jif-peanut-butter','jif-peanut-butter-jar'],
  ['factory-smart-glass','smart-glass-panel'],
  ['factory-folgers-coffee','folgers-ground-coffee']
 ];
 for(const [businessId,outputId] of expected){
  const state=createInitialState();
  const definition=BUSINESS_LISTINGS.find(x=>x.id===businessId);
  assert.ok(definition);
  state.businessAssets.push({id:businessId,equipment:[],productionBatches:[]});
  const recipe=businessProductionRecipes(definition)[0];
  for(const [id,qty] of Object.entries(recipe.inputs))state.inventory.items.push({id,qty});
  assert.match(startBusinessProduction(state,businessId,recipe.id,{now:1000}),/started/);
  assert.match(collectBusinessProduction(state,businessId,{now:1000+10_000_000}),/Collected/);
  assert.equal(state.inventory.items.find(x=>x.id===outputId)?.qty,recipe.quantity);
 }
});

test('requested afterhours, lounge, private lab and laundromat images are assigned to the correct businesses',()=>{
 const expected={
  'afterhours-market':'store_storageShop.png',
  'underground-lounge':'store_milkBar.png',
  'private-lab':'store_investmentProperty16.png',
  laundromat:'store_convenStore.png'
 };
 for(const [id,file] of Object.entries(expected)){
  const listing=BUSINESS_LISTINGS.find(x=>x.id===id);
  assert.ok(listing?.image?.endsWith('/'+file),id+' artwork');
  assert.ok(COMMERCIAL_LOCATION_ASSETS.some(x=>x.file===file),file+' source asset');
 }
});

test('Search the City costs four stamina and does not display or append search history',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 const cityStart=html.indexOf('id="panel-city"'),search=html.indexOf('id="city-search-card"'),subsystems=html.indexOf('id="city-subsystems"');
 assert.ok(cityStart>=0&&search>cityStart&&subsystems>search);
 assert.match(html,/data-action="searchCityLoot" data-value="current"/);
 assert.match(html,/Search the City · 4 Stamina/);
 assert.doesNotMatch(html,/city-search-results|city-loot-history|Search history below/i);
 assert.doesNotMatch(app,/city-search-results|city-loot-history|worldSearch\.history/);
 const actLine=app.split('\n').find(x=>x.startsWith('function act('));
 assert.ok(actLine);
 assert.doesNotMatch(actLine,/\['travel','explore','searchDistrict','searchCityLoot'/);
});
test('business portfolio uses stacked category cards and category-specific business listings',()=>{
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 assert.match(app,/function renderBusinessDirectory\(s\)/);
 assert.match(app,/business-category-directory/);
 assert.match(app,/data-business-category=/);
 assert.match(app,/business-item-directory/);
 assert.match(app,/data-business-category-back/);
 assert.match(app,/data-business-profile=/);
 assert.match(app,/categoryOf=b=>b\.investmentProperty\?'Investment properties'/);
});
test('canonical image request list reflects the three separate salvaged-metal images and current requests',()=>{
 const list=readFileSync(new URL('../docs/development/STORE_IMAGE_REQUEST_LIST_1.2.51.md',import.meta.url),'utf8');
 assert.match(list,/salvaged-steel-pallet/);
 assert.match(list,/salvaged-mixed-metal-pallet/);
 assert.match(list,/salvaged-metal-offcuts-pallet/);
 assert.match(list,/store_toolBox\.png/);
 assert.match(list,/store_bank\.png/);
 assert.match(list,/store_pharmacy\.png/);
 assert.match(list,/store_smallGroceryStore\.png/);
 assert.match(list,/store_ironFactory\.png/);
 assert.match(list,/store_company01_PLACE\.png/);
 assert.match(list,/store_warehouseShop\.png/);
 assert.match(list,/store_sawmillUS\.png/);
 assert.match(list,/old generic Salvaged Metal Bundle/);
});
