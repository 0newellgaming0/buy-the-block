import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createInitialState,normalizeState} from '../src/core/state.js';
import {getProfileImage,setProfileImage,getSystemImageKeys} from '../src/systems/image-profile.js';
import {iconMarkup,ICON_IDS} from '../src/ui/icons.js';

test('system artwork atlas is a valid WebP image',()=>{
 const bytes=readFileSync(new URL('../assets/system/system-icons.webp',import.meta.url));
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
});

test('all system icon identifiers render through the WebP atlas',()=>{
 for(const id of ICON_IDS){
  const markup=iconMarkup(id);
  assert.match(markup,/system-image-icon--[a-z-]+/);
  assert.doesNotMatch(markup,/\p{Extended_Pictographic}/u);
 }
 assert.match(iconMarkup('🏪'),/system-image-icon--corner-store/);
});

test('profile image assignments survive save normalization',()=>{
 const state=createInitialState();
 assert.equal(getProfileImage(state,'city','newell-metro'),'city-skyline');
 setProfileImage(state,'person','contact-42','people-group');
 const restored=normalizeState(JSON.parse(JSON.stringify(state)));
 assert.equal(getProfileImage(restored,'person','contact-42','player-portrait'),'people-group');
 assert.equal(getProfileImage(restored,'person','unknown','player-portrait'),'player-portrait');
 assert.ok(getSystemImageKeys().includes('player-portrait'));
});

test('profile image assignment rejects unknown image assets',()=>{
 const state=createInitialState();
 assert.throws(()=>setProfileImage(state,'person','contact-42','missing-image'),/Unknown system WebP image/);
});

import {STORE_ASSET_INDEX,STORE_ASSET_ITEMS,STORE_ASSET_VEHICLES,STORE_ASSET_HOMES,STORE_ASSET_BUSINESSES} from '../src/content/catalogs/store-assets.generated.js';
test('imported store image catalog records are complete and every gameplay family is wired',()=>{
 assert.ok(Array.isArray(STORE_ASSET_INDEX));
 for(const row of STORE_ASSET_INDEX){assert.ok(row.id&&row.name&&row.sourceFilename&&row.image&&row.sha256);assert.match(row.image,/^\\/assets\\/source\\/store-catalog\\//);}
 for(const row of [...STORE_ASSET_ITEMS,...STORE_ASSET_VEHICLES,...STORE_ASSET_HOMES,...STORE_ASSET_BUSINESSES])assert.ok(row.id&&row.name&&row.image&&row.description);
 const rpg=readFileSync(new URL('../src/content/catalogs/rpg.js',import.meta.url),'utf8');
 const property=readFileSync(new URL('../src/systems/property.js',import.meta.url),'utf8');
 const business=readFileSync(new URL('../src/content/catalogs/businesses.js',import.meta.url),'utf8');
 assert.match(rpg,/STORE_ASSET_ITEMS/);assert.match(rpg,/STORE_ASSET_VEHICLES/);
 assert.match(property,/STORE_ASSET_HOMES/);assert.match(business,/STORE_ASSET_BUSINESSES/);
});

test('store image pack importer is valid Node source and is wired into the app catalog',()=>{
 execFileSync(process.execPath,['--check','scripts/import-store-asset-pack.mjs'],{cwd:new URL('..',import.meta.url)});
 const importer=readFileSync(new URL('../scripts/import-store-asset-pack.mjs',import.meta.url),'utf8');
 assert.match(importer,/inflateRawSync/);
 assert.match(importer,/crc32\(data\)===crc/);
 assert.match(importer,/STORE_ASSET_INDEX/);
 assert.match(importer,/STORE_ASSET_ITEMS/);
 assert.match(importer,/STORE_ASSET_VEHICLES/);
 assert.match(importer,/STORE_ASSET_HOMES/);
 assert.match(importer,/STORE_ASSET_BUSINESSES/);
});
