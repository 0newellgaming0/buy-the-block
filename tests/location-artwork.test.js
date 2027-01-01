import test from 'node:test';
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import {CITY_OVERVIEW_ARTWORK,GANG_SPOT_ARTWORK,NEIGHBORHOOD_ARTWORK} from '../src/content/catalogs/location-artwork.js';
import {CITY_NEIGHBORHOODS} from '../src/content/catalogs/locations.js';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');

test('every city neighborhood has an explicit original supplied artwork mapping',async()=>{
 const expected=CITY_NEIGHBORHOODS.map(x=>x.id).sort();
 assert.deepEqual(Object.keys(NEIGHBORHOOD_ARTWORK).sort(),expected);
 for(const path of Object.values(NEIGHBORHOOD_ARTWORK))await access(new URL(path,root));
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
 assert.match(css,/\.location-scene-image--cover/);
 assert.match(css,/object-fit:contain/);
});
