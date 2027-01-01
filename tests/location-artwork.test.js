import test from 'node:test';
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import {CITY_OVERVIEW_ARTWORK,GANG_SPOT_ARTWORK,NEIGHBORHOOD_ARTWORK} from '../src/content/catalogs/location-artwork.js';
import {CITY_NEIGHBORHOODS} from '../src/content/catalogs/locations.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');

test('every city neighborhood has an explicit original supplied artwork mapping',async()=>{
 const expected=CITY_NEIGHBORHOODS.map(x=>x.id).sort();
 assert.deepEqual(Object.keys(NEIGHBORHOOD_ARTWORK).sort(),expected);
 for(const path of Object.values(NEIGHBORHOOD_ARTWORK)){await access(new URL(path,root));const bytes=await readFile(new URL(path,root));assert.equal(bytes.readUInt32BE(16),512,path+' width');assert.equal(bytes.readUInt32BE(20),512,path+' height');}
});

test('the corner store and small grocery retain their distinct supplied business artwork',()=>{
 const corner=BUSINESS_LISTINGS.find(x=>x.id==='corner-store');
 const grocery=BUSINESS_LISTINGS.find(x=>x.image?.endsWith('/store_smallGroceryStore.png'));
 assert.ok(corner?.image?.endsWith('/store_convenStore.png'));
 assert.ok(grocery);
 assert.notEqual(corner.id,grocery.id);
});

test('city and gang scenes use existing environment artwork',async()=>{
 assert.equal(CITY_OVERVIEW_ARTWORK,'assets/environments/street.webp');
 assert.equal(GANG_SPOT_ARTWORK,'assets/environments/underground.webp');
 await access(new URL(CITY_OVERVIEW_ARTWORK,root));
 await access(new URL(GANG_SPOT_ARTWORK,root));
});

test('directory renderers use source-backed scene images and never use the tiny profile icon atlas',async()=>{
 const app=await read('src/app.js');
 const css=await read('styles.css');
 assert.match(app,/sceneImage\(CITY_OVERVIEW_ARTWORK/);
 assert.match(app,/sceneImage\(GANG_SPOT_ARTWORK/);
 assert.match(app,/sceneImage\(NEIGHBORHOOD_ARTWORK\[n\.id\]/);
 assert.doesNotMatch(app,/profileImageIcon|getProfileImage/);
 assert.doesNotMatch(app,/system-icons\.webp/);
 assert.match(css,/\.city-directory-card--scene/);
 assert.doesNotMatch(css,/\.city-directory-card:has\(/);
 assert.match(css,/\.location-scene-image--cover/);
 assert.match(css,/object-fit:contain/);
});
