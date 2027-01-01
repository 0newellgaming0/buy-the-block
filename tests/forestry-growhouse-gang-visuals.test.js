import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInitialState} from '../src/core/state.js';
import {FORESTRY_AREAS} from '../src/content/catalogs/forestry.js';
import {FORESTRY_SCENES,FORESTRY_ENVIRONMENT_IMAGES} from '../src/systems/forestry-preview.js';
import {FORESTRY_ASSETS} from '../src/content/catalogs/uploaded-assets.js';
import {MANIFEST_ITEMS} from '../src/content/catalogs/manifest-expansions.js';
import {DRUG_LABS,LAB_RECIPES,TRADE_GOODS} from '../src/content/catalogs/underground-market.js';
import {buyDrugLab,startLabProduction} from '../src/systems/underground-market.js';
import {chopWood,buyLumberMill,upgradeLumberMill,processLumber} from '../src/systems/forestry.js';
import {assignGangVehicle,returnGangVehicle,autoEquipGang,payGangHospitalBill} from '../src/systems/world-progression.js';


test('growhouse and forestry catalogs use their existing original artwork',()=>{
 const facilities=DRUG_LABS.filter(x=>x.facility==='growhouse');
 assert.deepEqual(facilities.map(x=>x.id),['pine-growhouse','river-growhouse','industrial-growhouse']);
 assert.ok(facilities.find(x=>x.id==='pine-growhouse').image.endsWith('.webp'));
 assert.equal(facilities.find(x=>x.id==='river-growhouse').image,'/assets/catalog/growhouse-riverfront.svg');
 assert.equal(facilities.find(x=>x.id==='industrial-growhouse').image,'/assets/catalog/growhouse-industrial.svg');
 for(const facility of facilities){assert.ok(facility.image,'Every growhouse facility must use its existing artwork');assert.equal(facility.iconEmoji,undefined,'Available facility artwork must not be replaced with emoji');}
 const strains=TRADE_GOODS.filter(x=>x.category==='Cultivated strain');
 assert.deepEqual(strains.map(x=>x.id),['pine-kush','river-haze','midnight-og','citrus-diesel']);
 for(const strain of strains){assert.ok(strain.image);assert.match(strain.image,/\.webp$/);}
 for(const [id,path] of [['grow-medium','grow-medium.svg'],['strain-seeds','strain-seeds.svg'],['nutrient-kit','nutrient-kit.svg'],['wood-logs','wood-logs.svg'],['wood-boards','wood-boards.svg']]){
  const item=MANIFEST_ITEMS.find(x=>x.id===id);
  assert.equal(item?.image,'/assets/catalog/'+path,id+' must use its existing original artwork');
  assert.equal(item?.iconEmoji,undefined,id+' must not replace available artwork with emoji');
  assert.doesNotThrow(()=>readFileSync(new URL('../assets/catalog/'+path,import.meta.url)),id+' artwork must exist');
 }
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 const preview=readFileSync(new URL('../src/systems/forestry-preview.js',import.meta.url),'utf8');
 const appSource=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 assert.match(css,/forestry-preview-canvas/);
 assert.doesNotMatch(css,/forestry-scene::before/);
 assert.equal(FORESTRY_ENVIRONMENT_IMAGES.length,5,'Forestry uses exactly five replaceable WebP environment slots');
 assert.equal(Object.keys(FORESTRY_SCENES).length,5,'All five environment slots have scene definitions');
 assert.deepEqual(Object.keys(FORESTRY_SCENES),FORESTRY_AREAS.map(area=>area.id),'Every forestry stand uses one of the five configured environments');
 for(const path of FORESTRY_ENVIRONMENT_IMAGES){
  assert.match(path,/\.webp$/,'Every forestry environment uses WebP');
  assert.doesNotThrow(()=>readFileSync(new URL('../'+path.replace(/^\.\//,''),import.meta.url)),'Forestry fallback image must exist');
 }
 for(const scene of Object.values(FORESTRY_SCENES)){
  assert.equal(scene.source,'vehicle-preview-environment-fallback');
  assert.equal(scene.replaceable,true);
  assert.match(scene.image,/\.webp$/);
 }
 assert.match(preview,/devicePixelRatio/);
 assert.match(preview,/forestryAssetsById/);
 assert.match(preview,/scene\.siteAssets/);
 assert.match(preview,/ctx\.drawImage\(prop/);
 assert.doesNotMatch(appSource,/Adjust scene image/i,'Scene image adjustment UI must not return');
 assert.doesNotMatch(appSource,/data-forestry-adjust=/,'Scene adjustment controls must not remain in the app');
 assert.match(appSource,/FORESTRY_ASSETS\.map/,'Uploaded forestry assets are displayed in the forestry module');
 assert.ok(FORESTRY_ASSETS.length>=25,'Uploaded forestry asset pack remains connected');
 assert.doesNotMatch(preview,/forestry-clearing\.svg/);
});
