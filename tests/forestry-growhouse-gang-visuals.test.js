import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInitialState} from '../src/core/state.js';
import {FORESTRY_AREAS} from '../src/content/catalogs/forestry.js';
import {MANIFEST_ITEMS} from '../src/content/catalogs/manifest-expansions.js';
import {DRUG_LABS,LAB_RECIPES,TRADE_GOODS} from '../src/content/catalogs/underground-market.js';
import {buyDrugLab,startLabProduction} from '../src/systems/underground-market.js';
import {chopWood,buyLumberMill,upgradeLumberMill,processLumber} from '../src/systems/forestry.js';
import {assignGangVehicle,returnGangVehicle,autoEquipGang,payGangHospitalBill} from '../src/systems/world-progression.js';


test('new growhouse and forestry artwork fallbacks are isolated to the eight unavailable images',()=>{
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
 assert.match(preview,/image:\s*''/);
 assert.match(preview,/focalX/);
 assert.match(preview,/focalY/);
 assert.match(preview,/zoom/);
 assert.match(preview,/devicePixelRatio/);
 assert.match(appSource,/data-forestry-adjust="image"/);
 assert.match(appSource,/data-forestry-adjust="zoom"/);
 assert.match(appSource,/data-forestry-adjust="focalX"/);
 assert.match(appSource,/data-forestry-adjust="focalY"/);
 assert.doesNotMatch(preview,/forestry-clearing\.svg/);
});
