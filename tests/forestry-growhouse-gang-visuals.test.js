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


test('growhouse facilities, cultivars and inputs use genuine WebP catalog artwork',()=>{
 const assetRoot=new URL('../assets/catalog/',import.meta.url);
 const readAsset=name=>readFileSync(new URL(name,assetRoot));
 const assertWebp=(path)=>{const bytes=readAsset(path);assert.equal(bytes.toString('ascii',0,4),'RIFF',path+' must be a RIFF image');assert.equal(bytes.toString('ascii',8,12),'WEBP',path+' must be WebP, not a renamed SVG');assert.ok(bytes.length>1000,path+' must contain real image data');};
 const facilities=DRUG_LABS.filter(x=>x.facility==='growhouse');
 assert.deepEqual(facilities.map(x=>x.id),['pine-growhouse','river-growhouse','industrial-growhouse']);
 for(const facility of facilities){assert.ok(facility.image,facility.id+' needs facility artwork');assert.match(facility.image,/\\.webp$/);assertWebp(facility.image.split('/').pop());}
 const strains=TRADE_GOODS.filter(x=>x.category==='Cultivated strain');
 assert.deepEqual(strains.map(x=>x.id),['pine-kush','river-haze','midnight-og','citrus-diesel']);
 for(const strain of strains){assert.ok(strain.image,strain.id+' needs its own item artwork');assert.match(strain.image,/\\.webp$/);assertWebp(strain.image.split('/').pop());}
 for(const id of ['grow-medium','strain-seeds','nutrient-kit']){const item=MANIFEST_ITEMS.find(x=>x.id===id);assert.ok(item?.image,id+' must have catalog artwork');assert.match(item.image,/\\.webp$/);assertWebp(item.image.split('/').pop());}
 for(const id of ['wood-logs','wood-boards']){const item=MANIFEST_ITEMS.find(x=>x.id===id);if(item?.image){assert.match(item.image,/\\.webp$/);assertWebp(item.image.split('/').pop());}}
});
