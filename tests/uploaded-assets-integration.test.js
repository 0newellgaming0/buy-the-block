import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {createInitialState} from '../src/core/state.js';
import {SYSTEMS,SEED_DOCUMENTS} from '../src/systems/document-library.js';
import {
 UPLOADED_GAMEPLAY_ASSETS,ASSET_REGISTRY_SUMMARY,CITY_PROP_ASSETS,COMMERCIAL_LOCATION_ASSETS,COMMERCIAL_PROP_ASSETS,COMMERCIAL_INVESTMENT_ASSETS,
 FORESTRY_ASSETS,INDUSTRIAL_ASSETS,MACHINERY_ASSETS,HOUSING_ASSETS,ROAD_VEHICLE_ASSETS,TOOL_FURNITURE_ASSETS,
 ROAD_VEHICLE_CATALOG,HOUSING_ASSET_LISTINGS,BUSINESS_ASSET_LISTINGS,INDUSTRIAL_BUSINESS_LISTINGS,
 UPLOADED_INVENTORY_ITEMS,CONSTRUCTION_MATERIAL_ITEMS,WORLD_ASSET_CATALOG
} from '../src/content/catalogs/uploaded-assets.js';
import {ITEMS,VEHICLES} from '../src/content/catalogs/rpg.js';
import {HOUSING_CATALOG,buyHome,ensureHousing} from '../src/systems/property.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';
import {buyBusinessAsset,accrueBusinessIncome} from '../src/systems/businesses.js';
import {buyVehicle} from '../src/systems/vehicles.js';
import {processLumber,buyForestryEquipment} from '../src/systems/forestry.js';
import {buyIndustrialEquipment} from '../src/systems/world-assets.js';
import {orderQuarryMaterials,startBusinessProduction,collectBusinessProduction} from '../src/systems/production.js';
import {acceptMission,completeMission} from '../src/systems/missions.js';
import {advanceVehicleWear,serviceVehicleAtBusiness} from '../src/systems/vehicles.js';
import {buyRaceCarUpgrade} from '../src/systems/racing.js';
import {hasHomeGarageAndJack} from '../src/systems/world-assets.js';
import {buyItem,CRAFT_RECIPES,inventoryCapacity} from '../src/systems/inventory.js';
import {placeWorldAsset,placeWorldAssetAtBusiness,placeWorldAssetAtProperty,removeWorldAsset,interactWorldAsset,getWorldAssetPlacements} from '../src/systems/world-assets.js';

const assetPath=path=>{const value=String(path).split('#')[0];return resolve(process.cwd(),value.startsWith('/')?value.slice(1):value.startsWith('./')?value.slice(2):value);};

test('all 619 manually uploaded assets are registered with stable unique IDs and exact existing paths',()=>{
 assert.equal(ASSET_REGISTRY_SUMMARY.total,619);
 assert.deepEqual(ASSET_REGISTRY_SUMMARY.byFolder,{
  'city-neighborhood-props':49,
  'commercial-property-business-locations':95,
  'forestry-lumber':30,
  'industrial-construction':63,
  'machinery':55,
  'property-housing':97,
  'road-vehicles':170,
  'tools-furniture-auto-parts':60
 });
 const ids=UPLOADED_GAMEPLAY_ASSETS.map(x=>x.id);
 assert.equal(new Set(ids).size,ids.length,'uploaded asset IDs are unique');
 for(const asset of UPLOADED_GAMEPLAY_ASSETS){
  assert.ok(asset.path.startsWith('/assets/'),asset.id);
  assert.equal(existsSync(assetPath(asset.path)),true,'missing uploaded source asset: '+asset.path);
  assert.ok(asset.system&&asset.category,asset.id);
 }
 for(const [folder,count] of Object.entries(ASSET_REGISTRY_SUMMARY.byFolder)){
  assert.equal(UPLOADED_GAMEPLAY_ASSETS.filter(asset=>asset.folder===folder).length,count,`${folder} registry count is stable`);
 }
});

test('every PNG in all eight supplied asset directories is present in the canonical registry',()=>{
 for(const [folder,count] of Object.entries(ASSET_REGISTRY_SUMMARY.byFolder)){
  const files=readdirSync(resolve(process.cwd(),'assets',folder)).filter(file=>/\.png$/i.test(file));
  assert.equal(files.length,count,folder+' directory file count matches the registry');
  for(const file of files)assert.ok(UPLOADED_GAMEPLAY_ASSETS.some(asset=>asset.path==='/assets/'+folder+'/'+file),folder+' image is registered: '+file);
 }
});

test('every uploaded category is connected to its gameplay catalog or world asset system',()=>{
 const routed=new Set([
  ...CITY_PROP_ASSETS.map(x=>x.id),
  ...BUSINESS_ASSET_LISTINGS.map(x=>x.assetId),
  ...COMMERCIAL_PROP_ASSETS.map(x=>x.id),
  ...FORESTRY_ASSETS.map(x=>x.id),
  ...INDUSTRIAL_ASSETS.map(x=>x.id),
  ...MACHINERY_ASSETS.map(x=>x.id),
  ...HOUSING_ASSET_LISTINGS.map(x=>x.assetId),
  ...ROAD_VEHICLE_CATALOG.map(x=>x.assetId),
  ...UPLOADED_INVENTORY_ITEMS.map(x=>x.assetId),
  ...CONSTRUCTION_MATERIAL_ITEMS.map(x=>x.assetId),
  ...WORLD_ASSET_CATALOG.map(x=>x.id)
 ]);
 for(const asset of UPLOADED_GAMEPLAY_ASSETS)assert.ok(routed.has(asset.id),'uploaded asset has no gameplay-system route: '+asset.path);
 assert.equal(CITY_PROP_ASSETS.length,49);
 assert.equal(COMMERCIAL_LOCATION_ASSETS.length,95);
 assert.ok(COMMERCIAL_PROP_ASSETS.length>13,'non-business commercial fixtures remain separate from business listings');
 assert.ok(COMMERCIAL_LOCATION_ASSETS.every(asset=>BUSINESS_ASSET_LISTINGS.some(listing=>listing.assetId===asset.id)||COMMERCIAL_PROP_ASSETS.some(prop=>prop.id===asset.id)),'Every commercial asset is either a business listing or an installable business fixture');
 assert.equal(FORESTRY_ASSETS.length,30);
 assert.equal(INDUSTRIAL_ASSETS.length,63);
 assert.equal(MACHINERY_ASSETS.filter(x=>x.folder==='machinery').length,55);
 assert.equal(HOUSING_ASSETS.length,97);
 assert.equal(ROAD_VEHICLE_ASSETS.length,170);
 assert.equal(TOOL_FURNITURE_ASSETS.length,60);
 assert.ok(UPLOADED_INVENTORY_ITEMS.some(item=>item.assetId===TOOL_FURNITURE_ASSETS.find(asset=>asset.file==='store_toolBox.png')?.id),'the supplied toolbox is connected to the inventory catalog');
 assert.ok(TOOL_FURNITURE_ASSETS.every(asset=>WORLD_ASSET_CATALOG.some(item=>item.id===asset.id)),'every uploaded tools/furniture asset is routed through the world-asset catalog');
 assert.equal(ROAD_VEHICLE_CATALOG.length,170);
 assert.equal(HOUSING_ASSET_LISTINGS.length,97);
 assert.ok(BUSINESS_ASSET_LISTINGS.length>30);
 assert.ok(INDUSTRIAL_BUSINESS_LISTINGS.length>=8);
 assert.ok(WORLD_ASSET_CATALOG.length>=144);
});

test('new storefront and commercial-building artwork is routed as passive investment property',()=>{
 const expected=['store_7eleven.png','store_churchsChicken.png','store_generalStore01.png','store_house01.png','store_kfc01.png','store_officeBuilding.png','store_sawmill.png','store_sawmillPlaceable.png'];
 for(const file of expected){
  const asset=COMMERCIAL_INVESTMENT_ASSETS.find(x=>x.file===file);
  assert.ok(asset,'commercial investment artwork '+file+' is registered');
  const listing=BUSINESS_ASSET_LISTINGS.find(x=>x.assetId===asset.id);
  assert.ok(listing,'commercial investment '+file+' has a purchasable listing');
  assert.equal(listing.investmentProperty,true,file+' is an investment property');
  assert.equal(listing.passiveRentalIncome,true,file+' earns passive commercial income');
 }
 assert.equal(COMMERCIAL_INVESTMENT_ASSETS.length,12);
});

test('in-game Library seeds the complete asset registry and Wiki publishing references',()=>{
 const assets=SYSTEMS.find(system=>system.id==='assets');
 assert.ok(assets);
 assert.ok(assets.docs.some(([id])=>id==='uploaded-asset-registry'));
 assert.ok(assets.docs.some(([id])=>id==='wiki-publishing-process'));
 const registry=SEED_DOCUMENTS.find(doc=>doc.id==='uploaded-asset-registry');
 const wiki=SEED_DOCUMENTS.find(doc=>doc.id==='wiki-publishing-process');
 assert.match(registry?.content||'',/619/);
 assert.match(registry?.content||'',/store_sawmill\.png/);
 assert.match(wiki?.content||'',/WIKI_PUBLISH_TOKEN/);
});

test('sawmill, logs, firewood and board-stack artwork have distinct product and building roles',()=>{
 const sawmill=BUSINESS_LISTINGS.find(item=>item.id==='newell-sawmill');
 assert.equal(sawmill?.image,'/assets/commercial-property-business-locations/store_carpentry.png');
 assert.equal(ITEMS.find(item=>item.id==='wood-logs')?.image,'/assets/forestry-lumber/store_sawmill.png');
 assert.equal(ITEMS.find(item=>item.id==='firewood')?.image,'/assets/forestry-lumber/store_firewoodStack01.png');
 const logs=FORESTRY_ASSETS.find(asset=>asset.file==='store_sawmill.png');
 assert.ok(logs,'the supplied log-stack image remains registered');
 assert.ok(WORLD_ASSET_CATALOG.some(asset=>asset.id===logs.id&&asset.worldType==='forestry-log-stack'&&asset.placement==='forestry-product-artwork'));
 for(const file of ['store_boardStack01.png','store_boardStack02.png','store_boardStack03.png','store_boardStackOld_ARRAY.png','store_firewoodStack01.png']){
  const source=FORESTRY_ASSETS.find(asset=>asset.file===file);
  const world=WORLD_ASSET_CATALOG.find(asset=>asset.id===source?.id);
  assert.ok(source,'supplied product image '+file+' remains registered');
  assert.equal(world?.placement,'forestry-product-artwork',file+' is product artwork, not an installable prop');
  assert.throws(()=>placeWorldAsset(createInitialState(),source.id),/not an installable world asset/,file+' must not be installable');
 }
 assert.ok(FORESTRY_ASSETS.some(asset=>asset.file==='store_sawmillAS.png'));
 assert.ok(FORESTRY_ASSETS.some(asset=>asset.file==='store_sawmillUS.png'));
});

test('uploaded road vehicles are real purchasable, owned and customizable vehicle definitions',()=>{
 for(const vehicle of ROAD_VEHICLE_CATALOG){
  assert.ok(VEHICLES.some(x=>x.id===vehicle.id),'vehicle '+vehicle.id+' missing from VEHICLES');
  assert.ok(vehicle.image&&existsSync(assetPath(vehicle.image)),'vehicle artwork missing for '+vehicle.id);
  for(const key of ['price','level','speed','attack','defense','capacity'])assert.ok(Number.isFinite(vehicle[key])&&vehicle[key]>=0,vehicle.id+' has invalid '+key);
 }
 const state=createInitialState();state.player.cash=100000000;state.player.progression.level=99;
 const selected=ROAD_VEHICLE_CATALOG[0];
 assert.match(buyVehicle(state,selected.id),/now yours/);
 assert.equal(state.vehicles.owned.some(x=>x.id===selected.id),true);
 assert.equal(state.vehicles.active,selected.id);
});

test('uploaded homes enter the residence catalog and retain artwork through purchase and ownership',()=>{
 for(const home of HOUSING_ASSET_LISTINGS){
  assert.ok(HOUSING_CATALOG.some(x=>x.id===home.id),'housing listing '+home.id+' missing');
  assert.ok(home.image&&existsSync(assetPath(home.image)),'housing artwork missing for '+home.id);
  assert.ok(home.price>0&&home.level>=1&&home.amenityTier>=1);
 }
 const state=createInitialState();state.player.cash=100000000;state.player.progression.level=99;
 const selected=HOUSING_ASSET_LISTINGS[0];
 assert.ok(buyHome(state,selected.id).includes(selected.name));
 const owned=state.housing.properties.find(x=>x.id===selected.id);
 assert.equal(owned.image,selected.image);
 assert.equal(owned.assetId,selected.assetId);
});

test('commercial and industrial property assets become acquirable, manageable businesses',()=>{
 for(const listing of [...BUSINESS_ASSET_LISTINGS,...INDUSTRIAL_BUSINESS_LISTINGS]){
  assert.ok(BUSINESS_LISTINGS.some(x=>x.id===listing.id),'business listing '+listing.id+' missing');
  assert.ok(listing.image&&existsSync(assetPath(listing.image)),'business artwork missing for '+listing.id);
  assert.ok(listing.price>0&&listing.level>=1&&listing.incomePerHour>=listing.costPerHour);
 }
 const state=createInitialState();state.player.cash=100000000;state.player.progression.level=99;
 const selected=INDUSTRIAL_BUSINESS_LISTINGS[0];
 assert.match(buyBusinessAsset(state,selected.id),/acquired/);
 const owned=state.businessAssets.find(x=>x.id===selected.id);
 assert.ok(owned);
});

test('uploaded tools and construction supplies are marketplace items with valid crafting mappings',()=>{
 for(const item of [...UPLOADED_INVENTORY_ITEMS,...CONSTRUCTION_MATERIAL_ITEMS]){
  assert.ok(ITEMS.some(x=>x.id===item.id),'item '+item.id+' missing from ITEMS');
  assert.ok(item.image&&existsSync(assetPath(item.image)),'item artwork missing for '+item.id);
 }
 for(const id of UPLOADED_INVENTORY_ITEMS.filter(item=>item.type==='equipment').map(item=>item.id)){
  const item=ITEMS.find(x=>x.id===id);
  assert.ok(item,'new equipment '+id+' missing');
  assert.ok(CRAFT_RECIPES.some(x=>x.output===id),'new equipment '+id+' has no recipe');
 }
 for(const material of CONSTRUCTION_MATERIAL_ITEMS)assert.equal(material.foundOnly,false,material.id+' should be available through the marketplace');
 const state=createInitialState();state.player.cash=100000;state.player.progression.level=99;
 const material=CONSTRUCTION_MATERIAL_ITEMS[0];
 assert.match(buyItem(state,material.id),/added to your inventory/);
 assert.equal(state.inventory.items.find(x=>x.id===material.id)?.qty,1);
});

test('neighborhood props can be installed and recreation props can be used in gameplay',()=>{
 const state=createInitialState();state.player.cash=100000;state.player.district='The Bottom';
 const hoop=CITY_PROP_ASSETS.find(x=>/basketballHoopStand/i.test(x.file));
 assert.ok(hoop);
 assert.match(placeWorldAsset(state,hoop.id),/installed in The Bottom/);
 const placement=getWorldAssetPlacements(state,'The Bottom').find(x=>x.assetId===hoop.id);
 assert.ok(placement);
 const before=state.player.gymExperience||0;
 assert.match(interactWorldAsset(state,placement.id),/Community workout completed/);
 assert.equal(state.player.gymExperience,before+2);
 assert.match(removeWorldAsset(state,placement.id),/removed from The Bottom/);
});

test('forestry props and industrial equipment install only in their supported gameplay sites',()=>{
 const barrelItem=UPLOADED_INVENTORY_ITEMS.find(x=>x.id==='asset-item-barrel01');
 assert.ok(barrelItem,'uploaded barrel must remain available as an inventory item');
 assert.equal(barrelItem.image,'/assets/tools-furniture-auto-parts/store_barrel01.png');
 assert.ok(CRAFT_RECIPES.some(x=>x.output==='asset-item-barrel01'),'uploaded barrel must remain connected to crafting');
 const state=createInitialState();state.player.cash=100000000;state.player.progression.level=99;
 const stump=FORESTRY_ASSETS.find(x=>/stump/i.test(x.file));
 assert.ok(stump);
 assert.throws(()=>placeWorldAsset(state,stump.id),/natural forestry feature|not installable equipment/i);
 const barrel=FORESTRY_ASSETS.find(x=>/woodBarrel/i.test(x.file));
 assert.ok(barrel);
 assert.equal(WORLD_ASSET_CATALOG.find(x=>x.id===barrel.id)?.worldType,'forestry-storage-prop');
 assert.equal(BUSINESS_ASSET_LISTINGS.some(x=>x.assetId===barrel.id),false,'barrels never become businesses');
 const forestryAsset=FORESTRY_ASSETS.find(x=>/frontloaderLogFork/i.test(x.file));
 assert.throws(()=>placeWorldAsset(state,forestryAsset.id),/purchased as owned work equipment/);
 assert.match(buyForestryEquipment(state,forestryAsset.id),/purchased as work equipment/);
 assert.ok(state.forestry.equipment.some(x=>x.assetId===forestryAsset.id));
 for(const file of ['store_arcadeGames.png','store_arcadepacmanGame.png','store_gasstationTank.png','store_shopBarberSet02.png']){
  const asset=COMMERCIAL_LOCATION_ASSETS.find(x=>x.file===file);
  assert.ok(asset);
  assert.ok(COMMERCIAL_PROP_ASSETS.some(x=>x.id===asset.id),file+' must remain a fixture, not a business listing');
  assert.equal(BUSINESS_ASSET_LISTINGS.some(x=>x.assetId===asset.id),false,file+' must not generate passive business income');
 }
 const facility=INDUSTRIAL_BUSINESS_LISTINGS[0];
 buyBusinessAsset(state,facility.id);
 const machine=INDUSTRIAL_ASSETS.find(x=>x.file==='store_excavator.png');
 assert.ok(machine);
 assert.throws(()=>placeWorldAsset(state,machine.id,facility.id),/purchased as owned work equipment/);
 assert.match(buyIndustrialEquipment(state,machine.id,facility.id),/purchased as handling work equipment/);
 const industrialOwner=state.businessAssets.find(x=>x.id===facility.id);
 assert.ok(industrialOwner.equipment.some(x=>x.assetId===machine.id),'machinery is owned as work equipment, not an installed prop');
 assert.equal(industrialOwner.equipmentStats.handling,1);
 assert.equal(industrialOwner.efficiency,0,'machinery does not create arbitrary passive efficiency bonuses');
 const commercialFixture=COMMERCIAL_LOCATION_ASSETS.find(x=>x.file==='store_arcadeGames.png');
 assert.ok(commercialFixture);
 assert.throws(()=>placeWorldAssetAtBusiness(state,commercialFixture.id+':'+facility.id),/not an installable fixture/,'industrial sites do not accept retail entertainment fixtures');
 assert.throws(()=>placeWorldAsset(state,CONSTRUCTION_MATERIAL_ITEMS[0].assetId,facility.id),/construction supply bundle/i);
});

test('home workshop and furniture props require owned property and persist as installed assets',()=>{
 const state=createInitialState();state.player.cash=100000;state.player.progression.level=99;
 const fixture=WORLD_ASSET_CATALOG.find(x=>x.file==='store_chair04.png');
 assert.ok(fixture);
 assert.match(placeWorldAsset(state,fixture.id,'grandmas-house'),/installed at/);
 assert.ok(state.housing.properties.find(x=>x.id==='grandmas-house').installedAssets.some(x=>x.assetId===fixture.id));
});

test('existing saved residences and businesses receive their matching uploaded artwork without replacing records',()=>{
 const state=createInitialState();state.player.cash=100000000;
 state.housing.properties.push({id:'mobile-home',owner:'player',name:'Legacy Mobile Home',kind:'Mobile home',value:4200,condition:90,upgrades:[],installedBuffs:[]});
 ensureHousing(state);
 const home=state.housing.properties.find(x=>x.id==='mobile-home');
 assert.equal(home.image,HOUSING_CATALOG.find(x=>x.id==='mobile-home').image);
 state.businessAssets.push({id:'corner-store',owner:state.player.name,condition:100,efficiency:0,lastAccruedAt:Date.now()-3600000,uncollected:0});
 accrueBusinessIncome(state,{now:Date.now(),random:()=>0});
 const business=state.businessAssets.find(x=>x.id==='corner-store');
 assert.ok(business.image&&business.image.endsWith('.png'));
});

test('commercial lumber processing is activated by the purchasable Lumber Mill business, not forestry machinery',()=>{
 const state=createInitialState();
 const sawmill=FORESTRY_ASSETS.find(x=>x.file==='store_sawmillAS.png');
 const tableSaw=FORESTRY_ASSETS.find(x=>x.file==='store_tableSaw_PREFAB.png');
 assert.ok(sawmill&&tableSaw,'the original sawmill and table-saw artwork must remain registered');
 state.player.cash=300000;state.player.progression.level=12;state.forestry.rank=1;
 assert.throws(()=>buyForestryEquipment(state,sawmill.id),/Choose a forestry machine/,'commercial sawmill is not sold as forestry work equipment');
 buyForestryEquipment(state,tableSaw.id);
 buyBusinessAsset(state,'newell-sawmill');
 assert.equal(state.forestry.rank,1,'commercial business acquisition does not require a forestry machinery rank');
 assert.equal(state.forestry.lumberMill.owned,true,'owning Newell Lumber Mill activates commercial processing');
 assert.equal(state.forestry.lumberMill.businessId,'newell-sawmill');
 state.forestry.selectedArea='pine-ridge';
 state.inventory.items.push({id:'wood-logs',qty:4});
 const now=Date.now();
 state.forestry.lumberMill.progressSeconds=0;
 state.forestry.lumberMill.lastProcessedAt=now-1800000;
 const result=processLumber(state,now);
 assert.equal(result.equipment.sawmill,false,'the commercial sawmill is represented by business ownership, not forestry equipment');
 assert.equal(result.equipment.tableSaw,true);
 assert.ok(result.secondsPerLog<600,'owned business and table saw improve processing speed');
 assert.ok(result.processed>=1,'the business activates a lumber-processing workflow');
 assert.ok(state.inventory.items.some(x=>x.id==='wood-planks'&&x.qty>0),'milled logs produce planks');
 assert.ok(state.inventory.items.some(x=>x.id==='wood-boards'&&x.qty>0),'milled logs produce boards');
});
test('installed forestry storage assets increase unique-item inventory capacity at the selected timber stand',()=>{
 const state=createInitialState();
 const base=inventoryCapacity(state);
 const storage=FORESTRY_ASSETS.find(x=>/woodBarrel|woodBox|woodenCrate|smallWoodDeposit|sawmillContainer|firewoodShed/i.test(x.file));
 assert.ok(storage,'uploaded forestry storage artwork must be registered');
 state.forestry={selectedArea:'pine-ridge',siteAssets:{'pine-ridge':[{assetId:storage.id}]}};
 assert.equal(inventoryCapacity(state),base+30,'installed timber-site sheds add their defined unique-item capacity');
 state.forestry.selectedArea='hardwood-grove';
 assert.equal(inventoryCapacity(state),base,'storage at another timber stand does not increase current-site capacity');
});

test('uploaded home air pump and floor jack assets perform vehicle service interactions',()=>{
 const state=createInitialState();state.player.cash=1000000;state.player.progression.level=99;
 const airPump=TOOL_FURNITURE_ASSETS.find(x=>x.file==='store_airPump01.png'),jack=TOOL_FURNITURE_ASSETS.find(x=>x.file==='store_carJack.png');
 const garage=WORLD_ASSET_CATALOG.find(x=>x.file==='store_garageSmall.png');
 const gasStation=BUSINESS_ASSET_LISTINGS.find(x=>x.category==='Fuel & convenience');
 assert.ok(airPump&&jack&&garage&&gasStation);
 buyBusinessAsset(state,gasStation.id);
 state.vehicles.owned.push({id:'service-test-car',condition:50,fuel:20,tirePressure:45,value:1000,capacity:40});state.vehicles.active='service-test-car';
 placeWorldAssetAtBusiness(state,airPump.id+':'+gasStation.id);
 assert.match(interactWorldAsset(state,airPump.id+':'+gasStation.id),/restored 35% tire pressure/);
 assert.equal(state.vehicles.owned[0].tirePressure,80);
 placeWorldAssetAtProperty(state,garage.id+':grandmas-house');
 placeWorldAssetAtProperty(state,jack.id+':grandmas-house');
 assert.match(interactWorldAsset(state,jack.id+':grandmas-house'),/repaired the selected vehicle by 35%/);
 assert.equal(state.vehicles.owned[0].condition,85);
});


test('uploaded circular saw accelerates the selected forestry stand production line',()=>{
 const state=createInitialState();
 const circularSaw=FORESTRY_ASSETS.find(x=>x.file==='store_circularSaw.png');
 assert.ok(circularSaw,'uploaded circular saw must remain registered');
 state.player.cash=100000;buyForestryEquipment(state,circularSaw.id);state.forestry.selectedArea='pine-ridge';
 state.inventory.items.push({id:'wood-logs',qty:1});
 state.forestry.lumberMill={owned:false,progressSeconds:0,lastProcessedAt:Date.now()-1800000};
 const result=processLumber(state,Date.now());
 assert.equal(result.equipment.tableSaw,true);
 assert.ok(result.processed>=1,'owned circular saw enables lumber processing');
 assert.ok(state.inventory.items.some(x=>x.id==='wood-planks'&&x.qty>0));
});

test('industrial excavators, quarries and storage assets receive operational facility roles',()=>{
 const state=createInitialState();state.player.cash=100000000;state.player.progression.level=99;
 const quarryDef=INDUSTRIAL_BUSINESS_LISTINGS.find(def=>INDUSTRIAL_ASSETS.find(x=>x.id===def.assetId)?.file==='store_stoneQuarry.png');
 const dump=VEHICLES.find(v=>ROAD_VEHICLE_ASSETS.find(asset=>asset.id===v.assetId&&/dumpTruck/i.test(asset.file)));
 const excavator=INDUSTRIAL_ASSETS.find(x=>x.file==='store_excavator.png'),container=INDUSTRIAL_ASSETS.find(x=>x.file==='store_container.png');
 assert.ok(quarryDef&&dump&&excavator&&container);
 buyBusinessAsset(state,quarryDef.id);buyVehicle(state,dump.id);
 assert.throws(()=>orderQuarryMaterials(state,CONSTRUCTION_MATERIAL_ITEMS[0].id,1),/excavator or stone crusher/);
 buyIndustrialEquipment(state,excavator.id,quarryDef.id);
 assert.throws(()=>orderQuarryMaterials(state,CONSTRUCTION_MATERIAL_ITEMS[0].id,1),/Install enough containers/);
 placeWorldAsset(state,container.id,quarryDef.id);
 const owned=state.businessAssets.find(x=>x.id===quarryDef.id);
 assert.equal(owned.equipment.find(x=>x.assetId===excavator.id).role,'handling');
 assert.equal(owned.installedAssets.find(x=>x.assetId===container.id).role,'storage');
 assert.ok(owned.storageCapacity>0);
 assert.match(orderQuarryMaterials(state,CONSTRUCTION_MATERIAL_ITEMS[0].id,2),/Dump-truck delivery completed/);
 assert.equal(state.inventory.items.find(x=>x.id===CONSTRUCTION_MATERIAL_ITEMS[0].id).qty,2);
});


test('uploaded property fixtures install and remove from the exact selected residence',()=>{
 const state=createInitialState();state.player.cash=100000;
 const chair=TOOL_FURNITURE_ASSETS.find(x=>x.file==='store_chair04.png');
 assert.ok(chair);
 state.housing.properties.push({id:'asset-test-home',owner:'player',name:'Asset Test Home',installedAssets:[]});
 placeWorldAssetAtProperty(state,chair.id+':asset-test-home');
 placeWorldAssetAtProperty(state,chair.id+':grandmas-house');
 assert.equal(state.housing.properties.find(x=>x.id==='asset-test-home').installedAssets.some(x=>x.assetId===chair.id),true);
 assert.equal(state.housing.properties.find(x=>x.id==='grandmas-house').installedAssets.some(x=>x.assetId===chair.id),true);
 assert.match(removeWorldAsset(state,chair.id+':asset-test-home'),/removed from Asset Test Home/);
 assert.equal(state.housing.properties.find(x=>x.id==='asset-test-home').installedAssets.some(x=>x.assetId===chair.id),false);
 assert.equal(state.housing.properties.find(x=>x.id==='grandmas-house').installedAssets.some(x=>x.assetId===chair.id),true);
});


test('uploaded commercial service fixtures improve business efficiency and reverse cleanly when removed',()=>{
 const state=createInitialState();state.player.cash=100000000;state.player.progression.level=99;
 buyBusinessAsset(state,'corner-store');
 const arcade=COMMERCIAL_PROP_ASSETS.find(x=>x.file==='store_arcadeGames.png');
 const atm=COMMERCIAL_PROP_ASSETS.find(x=>x.file==='store_bankATM.png');
 assert.ok(arcade&&atm);
 placeWorldAssetAtBusiness(state,arcade.id+':corner-store');
 placeWorldAssetAtBusiness(state,atm.id+':corner-store');
 const owned=state.businessAssets.find(x=>x.id==='corner-store');
 assert.equal(owned.installedAssets.find(x=>x.assetId===arcade.id).role,'entertainment');
 assert.equal(owned.installedAssets.find(x=>x.assetId===atm.id).role,'financial-service');
 assert.equal(owned.fixtureStats.entertainment,1);
 assert.equal(owned.fixtureStats['financial-service'],1);
 assert.equal(owned.efficiency,5);
 removeWorldAsset(state,arcade.id+':corner-store');
 assert.equal(owned.efficiency,2);
 assert.equal(owned.fixtureStats.entertainment,0);
 removeWorldAsset(state,atm.id+':corner-store');
 assert.equal(owned.efficiency,0);
});


test('bakery and dairy businesses run timed production recipes using real inventory inputs and outputs',()=>{
 const state=createInitialState();state.player.cash=1000000;state.player.progression.level=99;
 const bakery=BUSINESS_ASSET_LISTINGS.find(x=>x.productionType==='bakery');
 const dairy=BUSINESS_ASSET_LISTINGS.find(x=>x.productionType==='dairy');
 assert.ok(bakery&&dairy);
 buyBusinessAsset(state,bakery.id);buyBusinessAsset(state,dairy.id);
 state.inventory.items.push({id:'food-stock',qty:20},{id:'packaging',qty:20},{id:'apple',qty:10});
 assert.match(startBusinessProduction(state,bakery.id,'baked-goods-box',{now:1000}),/started/);
 assert.throws(()=>collectBusinessProduction(state,bakery.id,{now:1000}),/No production batches are ready/);
 assert.match(collectBusinessProduction(state,bakery.id,{now:1000+901000}),/Baked goods box/);
 assert.ok(state.inventory.items.some(x=>x.id==='baked-goods-box'&&x.qty===2));
 assert.match(startBusinessProduction(state,dairy.id,'fruit-cup',{now:2000000}),/started/);
 assert.match(collectBusinessProduction(state,dairy.id,{now:2000000+601000}),/Fresh fruit cup/);
 assert.ok(state.inventory.items.some(x=>x.id==='fruit-cup'&&x.qty===3));
});

test('mission contracts require and consume their listed inventory supplies',()=>{
 const state=createInitialState();
 state.missions.offers.push({id:'supply-contract',item:'delivery crates',task:'Prepare a delivery',context:'delivery',requester:'Test customer',reward:10,xp:1,rep:0,heat:0,requiredItems:[{id:'packaging',quantity:2}],status:'offered',stages:[]});
 assert.throws(()=>acceptMission(state,'supply-contract'),/Mission supplies missing/);
 state.inventory.items.push({id:'packaging',qty:2});
 assert.match(acceptMission(state,'supply-contract'),/Mission accepted/);
 assert.equal(state.inventory.items.some(x=>x.id==='packaging'),false,'required supplies are consumed when the mission is accepted');
 state.player.stamina=20;assert.match(completeMission(state),/Mission complete/);
 assert.equal(state.inventory.items.some(x=>x.id==='packaging'),false,'consumed mission supplies remain absent after completion');
});

test('gas stations provide tire-air service across all neighborhood service locations',()=>{
 const state=createInitialState();state.player.cash=1000000;state.player.progression.level=99;
 const station=BUSINESS_ASSET_LISTINGS.find(x=>x.serviceType==='fuel-and-tire-air');
 const pump=TOOL_FURNITURE_ASSETS.find(x=>x.file==='store_airPump01.png');
 assert.ok(station&&pump);
 buyBusinessAsset(state,station.id);
 const owned=state.businessAssets.find(x=>x.id===station.id);
 assert.ok(owned.serviceLocations.length>1);
 state.vehicles.owned.push({id:'tire-service-car',condition:100,fuel:50,tirePressure:42});state.vehicles.active='tire-service-car';
 placeWorldAssetAtBusiness(state,pump.id+':'+station.id);
 assert.match(interactWorldAsset(state,pump.id+':'+station.id),/restored 35% tire pressure/);
 assert.equal(state.vehicles.owned[0].tirePressure,77);
});

test('direct gas-station pump interactions apply elapsed tire wear before inflating',()=>{
 const state=createInitialState();state.player.cash=1000000;state.player.progression.level=99;
 const station=BUSINESS_ASSET_LISTINGS.find(x=>x.serviceType==='fuel-and-tire-air');
 const pump=TOOL_FURNITURE_ASSETS.find(x=>x.file==='store_airPump01.png');
 assert.ok(station&&pump);
 buyBusinessAsset(state,station.id);
 const now=Date.now();
 state.vehicles.owned.push({id:'elapsed-air-service-car',condition:100,fuel:50,tirePressure:42,tireWearUpdatedAt:now-8*60*60*1000,tireWearRemainderMs:0});
 state.vehicles.active='elapsed-air-service-car';
 placeWorldAssetAtBusiness(state,pump.id+':'+station.id);
 assert.match(interactWorldAsset(state,pump.id+':'+station.id),/restored 35% tire pressure/);
 assert.equal(state.vehicles.owned[0].tirePressure,75,'eight elapsed hours remove 2 pressure points before the pump restores 35');
});

test('forge shops repair vehicles and car-repair businesses operate as tire shops',()=>{
 const state=createInitialState();state.player.cash=1000000;state.player.progression.level=99;
 const forge=BUSINESS_ASSET_LISTINGS.find(x=>x.serviceType==='vehicle-repair');
 const tire=BUSINESS_ASSET_LISTINGS.find(x=>x.serviceType==='tire-service');
 assert.ok(forge&&tire);
 buyBusinessAsset(state,forge.id);buyBusinessAsset(state,tire.id);
 state.vehicles.owned.push({id:'shop-service-car',condition:25,fuel:60,tirePressure:20});state.vehicles.active='shop-service-car';
 assert.match(serviceVehicleAtBusiness(state,forge.id),/mechanical repairs/);
 assert.equal(state.vehicles.owned[0].condition,85);
 assert.match(serviceVehicleAtBusiness(state,tire.id),/tire service/);
 assert.equal(state.vehicles.owned[0].tirePressure,90);
});

test('small and large home garages provide storage and gate floor-jack vehicle repairs and race upgrades',()=>{
 const state=createInitialState();state.player.cash=1000000;state.player.progression.level=99;
 const garage=WORLD_ASSET_CATALOG.find(x=>x.file==='store_garageSmall.png');
 const jack=TOOL_FURNITURE_ASSETS.find(x=>x.file==='store_carJack.png');
 assert.ok(garage&&jack);
 const base=inventoryCapacity(state);
 assert.throws(()=>placeWorldAssetAtProperty(state,jack.id+':grandmas-house'),/garage/);
 placeWorldAssetAtProperty(state,garage.id+':grandmas-house');
 assert.equal(inventoryCapacity(state),base+30);
 placeWorldAssetAtProperty(state,jack.id+':grandmas-house');
 assert.equal(hasHomeGarageAndJack(state),true);
 state.vehicles.owned.push({id:'garage-test-car',condition:45,fuel:50,tirePressure:80});state.vehicles.active='garage-test-car';
 assert.match(interactWorldAsset(state,jack.id+':grandmas-house'),/repaired the selected vehicle by 35%/);
 assert.match(buyRaceCarUpgrade(state,'garage-test-car','sport-tires'),/installed on your vehicle/);
});

test('vehicle tire pressure depletes over elapsed time and reduces race readiness',()=>{
 const state=createInitialState();
 state.vehicles.owned.push({id:'wear-test-car',condition:100,fuel:100,tirePressure:100,tireWearUpdatedAt:1000,tireWearRemainderMs:0});
 advanceVehicleWear(state,1000+8*60*60*1000);
 assert.equal(state.vehicles.owned[0].tirePressure,98);
});


test('industrial cement factory runs its large-scale concrete recipe after required mixer purchase',()=>{
 const state=createInitialState();state.player.cash=100000000;state.player.progression.level=99;
 const factory=INDUSTRIAL_BUSINESS_LISTINGS.find(x=>x.productionType==='cement');
 const mixer=INDUSTRIAL_ASSETS.find(x=>x.file==='store_cementMixer.png');
 assert.ok(factory&&mixer);
 buyBusinessAsset(state,factory.id);
 state.inventory.items.push({id:'crushed-aggregate',qty:10},{id:'salvaged-metal-offcuts-pallet',qty:10},{id:'packaging',qty:10});
 assert.throws(()=>startBusinessProduction(state,factory.id,'concrete-mix-batch',{now:1000}),/cement mixer/);
 buyIndustrialEquipment(state,mixer.id,factory.id);
 assert.match(startBusinessProduction(state,factory.id,'concrete-mix-batch',{now:1000}),/started/);
 assert.match(collectBusinessProduction(state,factory.id,{now:1000+1801000}),/Ready-mix concrete batch/);
 assert.ok(state.inventory.items.some(x=>x.id==='concrete-mix'&&x.qty===8));
});

test('oil plants, refineries, quarries and stone crushers run timed large-scale factory recipes',()=>{
 const state=createInitialState();state.player.cash=100000000;state.player.progression.level=99;
 const findFactory=type=>INDUSTRIAL_BUSINESS_LISTINGS.find(x=>x.productionType===type);
 const findMachine=file=>INDUSTRIAL_ASSETS.find(x=>x.file===file);
 const oil=findFactory('oil'),refinery=findFactory('refinery'),quarry=findFactory('quarry'),crusher=findFactory('aggregate');
 const pump=findMachine('store_waterPumpMedium.png'),crane=findMachine('store_craneSmall01.png'),excavator=findMachine('store_excavator.png');
 assert.ok(oil&&refinery&&quarry&&crusher&&pump&&crane&&excavator);
 buyBusinessAsset(state,oil.id);state.inventory.items.push({id:'repair-parts',qty:10},{id:'fastener-kit',qty:10});buyIndustrialEquipment(state,pump.id,oil.id);
 assert.match(startBusinessProduction(state,oil.id,'crude-oil-extraction',{now:1000}),/started/);
 assert.match(collectBusinessProduction(state,oil.id,{now:1000+1801000}),/Crude oil stock/);
 assert.ok(state.inventory.items.some(x=>x.id==='raw-crude-oil'&&x.qty===8));
 buyBusinessAsset(state,refinery.id);state.inventory.items.find(x=>x.id==='raw-crude-oil').qty+=4;state.inventory.items.push({id:'packaging',qty:6},{id:'repair-parts',qty:2});buyIndustrialEquipment(state,crane.id,refinery.id);
 assert.match(startBusinessProduction(state,refinery.id,'refined-fuel-batch',{now:3000000}),/started/);
 assert.match(startBusinessProduction(state,refinery.id,'industrial-lubricant-batch',{now:3000001}),/started/);
 assert.match(collectBusinessProduction(state,refinery.id,{now:3000000+2401000}),/Refined fuel drums/);
 assert.ok(state.inventory.items.some(x=>x.id==='refined-fuel'&&x.qty===6));
 assert.ok(state.inventory.items.some(x=>x.id==='industrial-lubricant'&&x.qty===4));
 buyBusinessAsset(state,quarry.id);state.inventory.items.push({id:'repair-parts',qty:5},{id:'fastener-kit',qty:5});buyIndustrialEquipment(state,excavator.id,quarry.id);
 assert.match(startBusinessProduction(state,quarry.id,'quarry-stone-extraction',{now:6000000}),/started/);
 assert.match(collectBusinessProduction(state,quarry.id,{now:6000000+1201000}),/Quarried raw stone/);
 buyBusinessAsset(state,crusher.id);state.inventory.items.push({id:'raw-stone',qty:6},{id:'packaging',qty:2});buyIndustrialEquipment(state,excavator.id,crusher.id);
 assert.match(startBusinessProduction(state,crusher.id,'graded-aggregate-batch',{now:8000000}),/started/);
 assert.match(collectBusinessProduction(state,crusher.id,{now:8000000+1501000}),/Graded crushed aggregate/);
 assert.ok(state.inventory.items.some(x=>x.id==='crushed-aggregate'&&x.qty===8));
});


test('logistics missions require an owned dump truck before acceptance',()=>{
 const state=createInitialState();
 const dump=VEHICLES.find(v=>ROAD_VEHICLE_ASSETS.some(asset=>asset.id===v.assetId&&/dumpTruck/i.test(asset.file)));
 assert.ok(dump);
 state.missions.offers.push({id:'dump-truck-contract',item:'aggregate delivery',task:'Deliver quarry materials',requiredItems:[],requiredEquipment:['dump-truck'],status:'offered'});
 assert.throws(()=>acceptMission(state,'dump-truck-contract'),/requires an owned dump truck/);
 state.vehicles.owned.push({id:dump.id,condition:100,fuel:100,tirePressure:100});
 assert.match(acceptMission(state,'dump-truck-contract'),/Mission accepted/);
});


test('every portable uploaded storage item has a usable capacity value',()=>{
 const storage=UPLOADED_INVENTORY_ITEMS.filter(item=>item.category==='Storage');
 assert.ok(storage.length>0);
 for(const item of storage)assert.ok(Number(item.capacity)>0,item.name+' must provide storage capacity');
 const state=createInitialState(),base=inventoryCapacity(state);
 state.inventory.items.push({id:storage[0].id,qty:2});
 assert.equal(inventoryCapacity(state),base+Number(storage[0].capacity)*2);
});


test('home garages, forestry sheds, utility huts and warehouses add real carrying capacity',()=>{
 const state=createInitialState();state.player.cash=100000;state.player.progression.level=99;
 const base=inventoryCapacity(state);
 const garage=COMMERCIAL_LOCATION_ASSETS.find(x=>x.file==='store_garageSmall.png');
 const shed=FORESTRY_ASSETS.find(x=>x.file==='store_firewoodShed01.png');
 const hut=CITY_PROP_ASSETS.find(x=>x.file==='store_firePlugHut.png');
 const warehouse=INDUSTRIAL_ASSETS.find(x=>x.file==='store_warehouse01.png');
 assert.ok(garage&&shed&&hut&&warehouse,'all supplied home storage additions must be registered');
 placeWorldAssetAtProperty(state,garage.id+':grandmas-house');
 placeWorldAssetAtProperty(state,shed.id+':grandmas-house');
 placeWorldAssetAtProperty(state,hut.id+':grandmas-house');
 placeWorldAssetAtProperty(state,warehouse.id+':grandmas-house');
 assert.equal(inventoryCapacity(state),base+150,'garage +30, forestry shed +30, utility hut +30, and warehouse +60 capacity');
 removeWorldAsset(state,warehouse.id+':grandmas-house');
 assert.equal(inventoryCapacity(state),base+90,'removing a storage building removes only its own capacity');
});

test('Grandmas House keeps the supplied rental-property image in the residence catalog and saved home records',()=>{
 const home=HOUSING_CATALOG.find(x=>x.id==='grandmas-house');
 assert.equal(home.image,'/assets/property-housing/store_rentalProperty01.png');
 const state=createInitialState();
 ensureHousing(state);
 assert.equal(state.housing.properties.find(x=>x.id==='grandmas-house').image,home.image);
});
