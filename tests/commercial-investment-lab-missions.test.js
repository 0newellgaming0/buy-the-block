import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInitialState,normalizeState} from '../src/core/state.js';
import {refreshUndergroundBuyers} from '../src/systems/underground-market.js';
import {runUndergroundActivity,UNDERGROUND_ACTIVITY_REQUIREMENTS} from '../src/systems/underground.js';
import {generateMission,acceptMission,MISSION_CATEGORIES,MISSION_LAB_PRODUCT_REQUIREMENTS} from '../src/systems/missions.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';
import {COMMERCIAL_FIXTURE_ASSETS,ROAD_VEHICLE_ASSETS} from '../src/content/catalogs/uploaded-assets.js';
import {canInstallCommercialFixture,placeWorldAsset} from '../src/systems/world-assets.js';

test('buyer leads survive state normalization and remain available to the UI',()=>{
 const state=createInitialState();
 const message=refreshUndergroundBuyers(state,{random:()=>0,now:1000});
 assert.match(message,/Found 3 buyer leads/);
 const normalized=normalizeState(state);
 assert.equal(normalized.undergroundMarket.buyerOffers.length,3);
 assert.ok(normalized.undergroundMarket.buyerOffers.every(x=>x.expiresAt>1000));
});

test('every street-network activity requires and consumes its listed lab products',()=>{
 for(const [activity,requirements] of Object.entries(UNDERGROUND_ACTIVITY_REQUIREMENTS)){
  const state=createInitialState();
  state.player.progression.level=activity==='favor'?1:activity==='resale'?2:activity==='backroom'?3:4;
  state.player.progression.streetRep=activity==='favor'?0:activity==='resale'?8:activity==='backroom'?18:25;
  if(activity==='crewjob')state.social.crew='test-crew';
  assert.throws(()=>runUndergroundActivity(state,activity,{random:()=>0}),/lab products in inventory/);
  for(const [id,qty] of Object.entries(requirements))state.inventory.items.push({id,qty});
  runUndergroundActivity(state,activity,{random:()=>0});
  for(const [id] of Object.entries(requirements))assert.equal(state.inventory.items.find(x=>x.id===id)?.qty||0,0,activity+' consumes '+id);
 }
});

test('all progression mission categories include and consume a lab product at acceptance',()=>{
 assert.deepEqual(Object.keys(MISSION_LAB_PRODUCT_REQUIREMENTS).sort(),[...MISSION_CATEGORIES].sort());
 for(const context of MISSION_CATEGORIES){
  const state=createInitialState();
  const mission=generateMission(state,{context,random:()=>0,now:1000});
  if(context==='logistics_run'){const dumpTruck=ROAD_VEHICLE_ASSETS.find(x=>/dumpTruck/i.test(x.file));assert.ok(dumpTruck);state.vehicles.owned.push({id:'test-dump-truck',assetId:dumpTruck.id});}
  const labRequirements=Object.entries(MISSION_LAB_PRODUCT_REQUIREMENTS[context]);
  for(const [id,qty] of Object.entries(Object.fromEntries(mission.requiredItems.map(x=>[x.id,x.quantity])))){
   const row=state.inventory.items.find(x=>x.id===id);if(row)row.qty+=qty;else state.inventory.items.push({id,qty});
  }
  assert.ok(labRequirements.every(([id,qty])=>mission.requiredItems.some(x=>x.id===id&&x.quantity===qty)),context+' includes lab product');
  state.missions.offers=[mission];
  acceptMission(state,mission.id);
  for(const [id] of labRequirements)assert.equal(state.inventory.items.find(x=>x.id===id)?.qty||0,0,context+' consumes '+id);
 }
});

test('commercial investment properties are passive portfolio assets, not fixtures',()=>{
 const investments=BUSINESS_LISTINGS.filter(x=>x.investmentProperty);
 assert.ok(investments.length>=3);
 assert.ok(investments.every(x=>x.passiveRentalIncome&&x.incomePerHour>x.costPerHour));
 assert.ok(investments.every(x=>['Commercial property investment','Commercial property'].includes(x.category)));
});

test('only eligible arcade, ATM and food-pantry fixtures can be installed at suitable businesses',()=>{
 assert.deepEqual(COMMERCIAL_FIXTURE_ASSETS.map(x=>x.file).sort(),['store_arcadeGames.png','store_arcadepacmanGame.png','store_bankATM.png','store_foodPantry01.png'].sort());
 const arcade=COMMERCIAL_FIXTURE_ASSETS.find(x=>x.file==='store_arcadeGames.png');
 const atm=COMMERCIAL_FIXTURE_ASSETS.find(x=>x.file==='store_bankATM.png');
 const pantry=COMMERCIAL_FIXTURE_ASSETS.find(x=>x.file==='store_foodPantry01.png');
 assert.equal(canInstallCommercialFixture(arcade.id,'community-cafe'),true);
 assert.equal(canInstallCommercialFixture(atm.id,'corner-store'),true);
 assert.equal(canInstallCommercialFixture(pantry.id,'corner-store'),true);
 assert.equal(canInstallCommercialFixture(atm.id,'community-bank'),false);
 const state=createInitialState();state.businessAssets=[{id:'community-bank',installedAssets:[]}];
 assert.throws(()=>placeWorldAsset(state,atm.id,'community-bank'),/not an installable fixture/);
 assert.equal(canInstallCommercialFixture(arcade.id,BUSINESS_LISTINGS.find(x=>x.investmentProperty).id),false);
});

test('bank and hospital business cards resolve the supplied storefront artwork',()=>{
 assert.match(BUSINESS_LISTINGS.find(x=>x.id==='community-bank').image,/store_bank\.png$/);
 assert.match(BUSINESS_LISTINGS.find(x=>x.id==='community-pharmacy').image,/store_pharmacy\.png$/);
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 for(const file of ['store_bank.png','store_pharmacy.png','store_smallGroceryStore.png','store_ironFactory.png','store_sawmillUS.png','store_company01_PLACE.png','store_convenStore.png','store_warehouseShop.png'])assert.ok(html.includes(file),file+' is used in Scope the Scene');
});

test('Underground guide is nested in the common collapsible help disclosure',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 assert.ok(!html.includes('<h3>Underground guide</h3>'));
 assert.match(app,/summary>Help & instructions<\/summary>/);
 assert.match(app,/subsystemGuide=panel\.id==='city-underground'/);
 assert.match(app,/<h4>Underground guide<\/h4>/);
});
