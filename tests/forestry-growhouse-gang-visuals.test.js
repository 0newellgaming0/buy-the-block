import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInitialState} from '../src/core/state.js';
import {FORESTRY_AREAS} from '../src/content/catalogs/forestry.js';
import {FORESTRY_SCENES} from '../src/systems/forestry-preview.js';
import {FORESTRY_ASSETS,HOME_FURNITURE_ASSETS,COMMERCIAL_FIXTURE_ASSETS} from '../src/content/catalogs/uploaded-assets.js';
import {MANIFEST_ITEMS} from '../src/content/catalogs/manifest-expansions.js';
import {DRUG_LABS,LAB_RECIPES,TRADE_GOODS} from '../src/content/catalogs/underground-market.js';
import {buyDrugLab,startLabProduction} from '../src/systems/underground-market.js';
import {chopWood,buyLumberMill,upgradeLumberMill,processLumber} from '../src/systems/forestry.js';
import {assignGangVehicle,returnGangVehicle,autoEquipGang,payGangHospitalBill} from '../src/systems/world-progression.js';


test('growhouse and forestry catalogs use qualifying source art or emoji fallbacks',()=>{
 const facilities=DRUG_LABS.filter(x=>x.facility==='growhouse');
 assert.deepEqual(facilities.map(x=>x.id),['pine-growhouse','river-growhouse','industrial-growhouse']);
 assert.equal(facilities.find(x=>x.id==='pine-growhouse').iconEmoji,'🏡');
 assert.equal(facilities.find(x=>x.id==='river-growhouse').iconEmoji,'🏡');
 assert.equal(facilities.find(x=>x.id==='industrial-growhouse').iconEmoji,'🏭');
 for(const facility of facilities){assert.ok(facility.image||facility.iconEmoji,'Every growhouse facility must use a real image or a crisp emoji fallback');}
 const strains=TRADE_GOODS.filter(x=>x.category==='Cultivated strain');
 assert.deepEqual(strains.map(x=>x.id),['pine-kush','river-haze','midnight-og','citrus-diesel']);
 for(const strain of strains){assert.equal(strain.iconEmoji,'🌿');assert.equal(strain.image,undefined);}
 for(const id of ['grow-medium','strain-seeds','nutrient-kit','wood-logs','wood-boards','firewood']){
  const item=MANIFEST_ITEMS.find(x=>x.id===id);
  assert.ok(item,id+' must remain in the material catalog');
  assert.ok(item.image||item.iconEmoji,id+' must use a valid raster image or crisp emoji fallback');
  assert.doesNotMatch(item.image||'',/\\.svg/i,id+' must not use vector icon artwork');
 }
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 const preview=readFileSync(new URL('../src/systems/forestry-preview.js',import.meta.url),'utf8');
 const appSource=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 assert.match(css,/forestry-preview-canvas/);
 assert.doesNotMatch(css,/forestry-scene::before/);
 assert.equal(Object.keys(FORESTRY_SCENES).length,5,'All five timber stands have scene definitions');
 assert.deepEqual(Object.keys(FORESTRY_SCENES),FORESTRY_AREAS.map(area=>area.id),'Every timber stand has its own uploaded-asset scene');
 for(const scene of Object.values(FORESTRY_SCENES)){
  assert.equal(scene.source,'uploaded-forestry-assets');
  assert.ok(scene.environmentAssets.length>=3,'Each scene uses multiple uploaded forestry assets');
  for(const placement of scene.environmentAssets){
   const asset=FORESTRY_ASSETS.find(item=>item.file===placement.file);
   assert.ok(asset,'Scene asset '+placement.file+' must be part of the supplied forestry pack');
   assert.doesNotThrow(()=>readFileSync(new URL('../'+asset.path.replace(/^\//,''),import.meta.url)),'Uploaded forestry scene asset must exist');
  }
 }
 assert.match(preview,/devicePixelRatio/);
 assert.match(preview,/forestryAssetsById/);
 assert.match(preview,/scene\.siteAssets/);
 assert.match(preview,/scene\.workEquipment/,'Owned forestry machines are rendered at the timber stand without being installed as props.');
 assert.match(preview,/drawAsset\(ctx,asset/);
 assert.doesNotMatch(preview,/vehicle-preview-environment-fallback|assets\/environments\/(?:garage|industrial|showroom|street|track)\.webp/,'Forestry must not use unrelated vehicle-preview backgrounds');
 assert.doesNotMatch(appSource,/Adjust scene image/i,'Scene image adjustment UI must not return');
 assert.doesNotMatch(appSource,/data-forestry-adjust=/,'Scene adjustment controls must not remain in the app');
 assert.match(appSource,/FORESTRY_AREAS\.map/,'Forestry view renders the timber stand destination catalog');
 assert.match(appSource,/data-timber-stand/,'Timber stand destinations open dedicated chopping pages');
 assert.doesNotMatch(appSource,/data-forestry-category|data-forestry-asset-profile/,'Forestry page does not contain machinery or site asset directories');
 assert.match(appSource,/CITY_PROP_ASSETS\.map/,'Uploaded neighborhood props are displayed in the neighborhood builder');
 assert.match(appSource,/COMMERCIAL_FIXTURE_ASSETS\.filter/,'Only the curated commercial fixture catalog is displayed in owned business profiles');
 assert.match(appSource,/canInstallCommercialFixture/,'Business fixture options are filtered by eligible location');
 assert.deepEqual(COMMERCIAL_FIXTURE_ASSETS.map(x=>x.file).sort(),['store_arcadeGames.png','store_arcadepacmanGame.png','store_bankATM.png','store_foodPantry01.png'].sort());
 assert.match(appSource,/INDUSTRIAL_ASSETS\.filter/,'Uploaded industrial equipment is displayed in owned facility profiles');
 assert.match(appSource,/HOME_FURNITURE_ASSETS/,'Only curated installable furniture and workshop fixtures are displayed in home amenities');
 assert.ok(HOME_FURNITURE_ASSETS.some(asset=>/carpentryTable/i.test(asset.file)),'Carpentry station artwork remains available');
 assert.match(appSource,/placeWorldAssetAtBusiness','placeWorldAssetAtProperty','removeWorldAsset','interactWorldAsset/,'Uploaded asset actions preserve string IDs through gameplay dispatch');
 assert.ok(FORESTRY_ASSETS.length>=25,'Uploaded forestry asset pack remains connected');
 assert.doesNotMatch(preview,/\.svg/i,'Forestry preview must not reference SVG artwork');
});

test('the Home Wood Planer amenity processes stored logs into distinct lumber products',()=>{
 const state=createInitialState();
 state.inventory.items=[{id:'wood-logs',qty:1}];
 state.housing.properties[0].installedBuffs=[{buff:{woodPlaner:1}}];
 state.housing.woodPlanerProcessing={progressSeconds:1800,lastProcessedAt:600000};
 state.forestry={rank:1,selectedArea:'pine-ridge',equipment:[],siteAssets:{}};
 const result=processLumber(state,600000);
 assert.equal(result.processed,1);
 assert.equal(result.secondsPerLog,1800);
 assert.equal(state.inventory.items.find(x=>x.id==='wood-logs')?.qty,undefined);
 assert.equal(state.inventory.items.find(x=>x.id==='wood-planks')?.qty,3);
 assert.equal(state.inventory.items.find(x=>x.id==='wood-boards')?.qty,2);
 assert.equal(state.inventory.items.find(x=>x.id==='firewood')?.qty,1);
 assert.equal(MANIFEST_ITEMS.find(x=>x.id==='firewood')?.image,'/assets/forestry-lumber/store_firewoodStack01.png');
});
