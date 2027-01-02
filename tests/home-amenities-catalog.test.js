import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState} from '../src/core/state.js';
import {UPLOADED_GAMEPLAY_ASSETS,UPLOADED_INVENTORY_ITEMS,HOME_ADDITION_ASSETS,HOME_FURNITURE_ASSETS} from '../src/content/catalogs/uploaded-assets.js';
import {ITEMS} from '../src/content/catalogs/rpg.js';
import {placeWorldAsset} from '../src/systems/world-assets.js';
import {activeHomeBuffs} from '../src/systems/property.js';
import {CRAFT_RECIPES,craftItem} from '../src/systems/inventory.js';
import {businessProductionRecipes} from '../src/systems/production.js';
import {LAB_RECIPES} from '../src/content/catalogs/underground-market.js';
import {resolveMarketLoot} from '../src/systems/underground-market.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';
import {readFile} from 'node:fs/promises';

test('home building and furniture catalogs contain only purpose-built installable assets',()=>{
 assert.ok(HOME_ADDITION_ASSETS.some(x=>x.homeCategory==='Garages'));
 assert.ok(HOME_ADDITION_ASSETS.some(x=>x.homeCategory==='Utility huts'));
 assert.ok(HOME_ADDITION_ASSETS.some(x=>x.homeCategory==='Storage buildings'));
 assert.ok(HOME_FURNITURE_ASSETS.some(x=>/tableChairs/i.test(x.file)));
 assert.ok(HOME_FURNITURE_ASSETS.some(x=>/carpentryTable/i.test(x.file)));
 assert.ok(HOME_FURNITURE_ASSETS.some(x=>/officeDesk/i.test(x.file)));
 assert.ok(HOME_FURNITURE_ASSETS.some(x=>/carpentryTable_PREFAB01/i.test(x.file)));
 for(const file of ['store_wateringCan.png','store_enginePallet.png','store_tiresPallet.png','store_woodenCrate03.png','store_cageContainer.png']){
  const asset=UPLOADED_GAMEPLAY_ASSETS.find(x=>x.file===file);
  assert.ok(asset,file+' must remain registered');
  assert.ok(UPLOADED_INVENTORY_ITEMS.some(x=>x.assetId===asset.id),file+' must be inventory, not an amenity');
  assert.ok(!HOME_FURNITURE_ASSETS.some(x=>x.id===asset.id));
  assert.ok(!HOME_ADDITION_ASSETS.some(x=>x.id===asset.id));
 }
 const locked=UPLOADED_GAMEPLAY_ASSETS.find(x=>x.file==='store_lockedContainer01.png');
 assert.ok(locked);
 assert.ok(!HOME_ADDITION_ASSETS.some(x=>x.id===locked.id));
});

test('non-installable watering cans and pallet goods cannot be placed as home amenities',()=>{
 const state=createInitialState();
 for(const file of ['store_wateringCan.png','store_enginePallet.png','store_tiresPallet.png','store_lockedContainer01.png']){
  const asset=UPLOADED_GAMEPLAY_ASSETS.find(x=>x.file===file);
  assert.throws(()=>placeWorldAsset(state,asset.id,'grandmas-house'),/inventory supply|cannot be placed|not an installable|loot-cache artwork/i);
 }
});

test('home gathering furniture and workstations contribute their intended active-home buffs',()=>{
 const state=createInitialState();
 const home=state.housing.properties.find(x=>x.id==='grandmas-house');
 const assetId=file=>UPLOADED_GAMEPLAY_ASSETS.find(x=>x.file===file).id;
 home.installedAssets=[
  {assetId:assetId('store_tableChairs04_PREFAB.png')},
  {assetId:assetId('store_carpentryTable_PREFAB.png')},
  {assetId:assetId('store_officeDesk01.png')},
  {assetId:assetId('store_carpentryTable_PREFAB01.png')}
 ];
 const buffs=activeHomeBuffs(state);
 assert.equal(buffs.teamBuilding,5);
 assert.equal(buffs.gangMorale,3);
 assert.equal(buffs.gangMeetingBonus,5);
 assert.equal(buffs.craftingDiscount,5);
 assert.equal(buffs.intelligence,1);
 assert.equal(buffs.studyXp,5);
 assert.equal(buffs.vehicleMaintenance,8);
});

test('carpentry recipes stay locked until the player crafts and installs a carpentry station',()=>{
 const state=createInitialState();
 state.player.progression.level=50;
 const recipe=CRAFT_RECIPES.find(x=>x.output==='folding-chair');
 assert.ok(recipe);
 assert.equal(recipe.station,'Carpentry bench');
 assert.throws(()=>craftItem(state,recipe.id),/Craft and install a carpentry workbench/);
 const station=CRAFT_RECIPES.find(x=>x.output==='asset-item-carpentrytable-prefab');
 assert.ok(station,'the carpentry station itself must be craftable without an existing carpentry bench');
 assert.notEqual(station.station,'Carpentry bench');
});

test('automotive production exposes palletized racing parts as inventory outputs',()=>{
 const business=BUSINESS_LISTINGS.find(x=>x.productionType==='parts');
 assert.ok(business,'an automotive workshop must expose parts production');
 const recipes=businessProductionRecipes(business);
 assert.ok(recipes.some(x=>x.output==='asset-item-enginepallet'));
 assert.ok(recipes.some(x=>x.output==='asset-item-tirespallet'));
 assert.ok(recipes.some(x=>x.output==='asset-item-boltspallet'));
 for(const recipe of recipes)assert.ok(ITEMS.some(x=>x.id===recipe.output),recipe.output+' must be a real inventory item');
});

test('home amenity UI uses categorized cards and does not expose every uploaded tool as an installable item',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 const css=await readFile(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(app,/function renderAmenityGroups\(items\)/);
 assert.match(app,/installedAmenities=amenities\.filter\(x=>x\.installed\)/);
 assert.match(app,/availableAmenities=amenities\.filter\(x=>!x\.installed\)/);
 assert.match(app,/data-open-home-item=/);
 assert.match(app,/function homeAmenityDescription\(asset\)/);
 assert.match(app,/Home Wood Planer is a residential amenity/);
 assert.match(app,/home-amenity-category/);
 assert.match(app,/Installed & active amenities/);
 assert.match(app,/Available amenities/);
 assert.match(app,/Gang gathering table & chairs/);
 assert.match(app,/Computer station/);
 assert.match(app,/Carpentry crafting station/);
 assert.doesNotMatch(app,/TOOL_FURNITURE_ASSETS\.filter\(asset=>!\/airPump/);
 assert.match(css,/\.home-amenity-grid/);
 assert.match(css,/\.home-amenity-actions button/);
});

test('greenhouse batches require reusable watering-can equipment',()=>{
 const recipes=LAB_RECIPES.filter(x=>x.facility==='growhouse');
 assert.ok(recipes.length>0);
 for(const recipe of recipes)assert.equal(recipe.requiredEquipment?.['asset-item-wateringcan'],1,recipe.id);
});

test('random market loot events use locked-container artwork without making it installable',()=>{
 const state=createInitialState();
 state.player.progression.level=99;
 resolveMarketLoot(state,{random:()=>0});
 assert.ok(state.events[0]?.image);
 assert.match(state.events[0]?.image||'',/lockedContainer01\.png$/i);
});
