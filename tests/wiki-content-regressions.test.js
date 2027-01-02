import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

const wikiSource=readFileSync(resolve(process.cwd(),'wiki/content.js'),'utf8');
const start=wikiSource.indexOf('['),end=wikiSource.lastIndexOf(']')+1;
assert.ok(start>=0&&end>start,'player Wiki content array exists');
const pages=JSON.parse(wikiSource.slice(start,end));
const page=id=>pages.find(item=>item.id===id);

test('player Wiki includes dedicated Home Upgrades guidance and supplied Wood Planer artwork',()=>{
 const home=page('home-upgrades'),housing=page('housing');
 assert.ok(home,'Home Upgrades page exists');
 assert.match(home.body,/stacked category cards/);
 assert.match(home.body,/Home Wood Planer/);
 assert.match(home.body,/store_tableSaw_PREFAB\.png/);
 assert.match(housing.body,/Home Upgrades directory/);
});

test('player Wiki documents forestry destinations, collapsed help and the correct lumber mill image',()=>{
 const forestry=page('forestry-and-lumber');
 assert.ok(forestry,'Forestry & Lumber page exists');
 assert.match(forestry.body,/separate stacked destination cards/);
 assert.match(forestry.body,/Chop Wood/);
 assert.match(forestry.body,/Recent Harvests/);
 assert.match(forestry.body,/collapsed by default/);
 assert.match(forestry.body,/store_carpentry\.png/);
 assert.match(forestry.body,/assets\/forestry-lumber\/store_sawmill\.png/);
});

test('player Wiki distinguishes commercial investment properties from installable fixtures',()=>{
 const businesses=page('businesses');
 assert.match(businesses.body,/investment properties/);
 assert.match(businesses.body,/passive rental income/);
 assert.match(businesses.body,/separate installable assets/);
 assert.match(businesses.body,/store_carpentry\.png/);
});

test('player Wiki documents Night Dust as bulk merchandise in addition to Sealed Cases',()=>{
 const bulk=page('underground-market-bulk-orders');
 const module=page('module-systems-underground-market');
 assert.ok(bulk,'bulk order guide exists');
 assert.match(bulk.body,/two Sealed Cases plus one Night Dust/);
 assert.match(bulk.body,/sellable underground trade good/);
 assert.match(module.body,/Night Dust/);
 assert.match(module.body,/Sealed Cases/);
});

test('player Wiki records all 169 road-vehicle images and separates the trailer attachment',()=>{
 assert.match(page('vehicles').body,/169 image-backed assets/);
 assert.match(page('vehicles').body,/dedicated trailer and cargo-attachment catalog/);
 assert.match(page('module-content-catalogs-rpg').body,/all 169 road-vehicle images/);
});

test('updated Wiki guide pages carry 1.2.66 and use Newell Lumber Mill artwork',()=>{
 for(const path of [
  'wiki/guides/housing.html','wiki/guides/businesses.html',
  'wiki/guides/module-systems-property.html','wiki/guides/module-systems-businesses.html',
  'wiki/guides/module-systems-underground-market.html','wiki/guides/module-content-catalogs-underground-market.html',
  'wiki/guides/module-systems-employment.html','wiki/index.html'
 ]){
  assert.match(readFileSync(resolve(process.cwd(),path),'utf8'),/Version 1\.2\.67/,path+' version');
 }
 for(const path of ['wiki/guides/item-market.html','wiki/guides/inventory.html','wiki/guides/vehicles.html'])assert.match(readFileSync(resolve(process.cwd(),path),'utf8'),/Version 1\.2\.78/,path+' version');
 assert.match(readFileSync(resolve(process.cwd(),'wiki/guides/module-content-catalogs-rpg.html'),'utf8'),/Version 1\.2\.78/,'road-vehicle catalog module Wiki version');
 const employment=readFileSync(resolve(process.cwd(),'wiki/guides/module-systems-employment.html'),'utf8');
 assert.match(employment,/Newell Lumber Mill/);
 assert.match(employment,/store_carpentry\.png/);
 assert.doesNotMatch(employment,/Newell Timber &amp; Sawmill/);
});
