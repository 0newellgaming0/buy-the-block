import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MACHINERY_ASSETS,INDUSTRIAL_ASSETS} from '../src/content/catalogs/uploaded-assets.js';
import {TRAILER_CATALOG} from '../src/systems/vehicles.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');

test('machinery marketplace is populated when the player opens its category and refreshed with game state',()=>{
 const start=app.indexOf('function showMarketplaceCategory');
 const end=app.indexOf('function showSubsystemPage',start);
 assert.ok(start>=0&&end>start);
 assert.match(app.slice(start,end),/if\(category==='machinery'\)renderMachineryMarket\(engine\.state\)/);
 const renderStart=app.indexOf('function render(){');
 const renderEnd=app.indexOf('\nfunction ',renderStart+20);
 assert.ok(renderStart>=0&&renderEnd>renderStart);
 assert.match(app.slice(renderStart,renderEnd),/renderMachineryMarket\(s\)/);
 assert.match(html,/id="market-machinery"/);
 assert.match(html,/id="machinery-market-list"/);
});

test('marketplace machinery cards use the complete uploaded work-equipment catalog',()=>{
 const start=app.indexOf('function renderMachineryMarket');
 const end=app.indexOf('function renderExpansion',start);
 assert.ok(start>=0&&end>start);
 const renderer=app.slice(start,end);
 assert.match(renderer,/\[\.\.\.MACHINERY_ASSETS\]/);
 assert.match(renderer,/class="market-card"/);
 assert.match(renderer,/Work equipment/);
 assert.doesNotMatch(renderer,/Forestry work machine|Industrial work machine|Forestry machinery for/);
 assert.match(renderer,/data-action="buyForestryEquipment"/);
 assert.match(renderer,/catalogIcon\(\{name:asset\.name,image:asset\.path\}\)/);
 assert.ok(MACHINERY_ASSETS.some(x=>x.folder==='machinery'));
 assert.ok(MACHINERY_ASSETS.some(x=>x.folder==='forestry-lumber'));
 assert.ok(MACHINERY_ASSETS.some(x=>x.folder==='industrial-construction'));
});

test('all uploaded trailer assets are ordinary asset-backed trailer listings, not one special case',()=>{
 const assets=[...MACHINERY_ASSETS,...INDUSTRIAL_ASSETS].filter((asset,index,all)=>/trailer|steelDropDeck/i.test(asset.file)&&all.findIndex(x=>x.id===asset.id)===index);
 assert.ok(assets.length>=10,'at least ten supplied trailer assets are present');
 assert.ok(TRAILER_CATALOG.length>=10,'marketplace exposes all supplied trailer listings');
 for(const asset of assets){
  assert.ok(TRAILER_CATALOG.some(row=>row.assetId===asset.id&&row.image===asset.path),asset.file+' has a matching listing');
 }
 const steel=TRAILER_CATALOG.find(x=>x.id==='steel-drop-deck-trailer');
 assert.ok(steel);
 assert.ok(TRAILER_CATALOG.indexOf(steel)>=0);
 assert.equal(TRAILER_CATALOG.length,assets.length);
});

test('steel drop-deck is not the sole trailer marketplace listing',()=>{
 assert.ok(TRAILER_CATALOG.some(x=>x.id==='utility-trailer'));
 assert.ok(TRAILER_CATALOG.some(x=>x.id==='semi-trailer'));
 assert.ok(TRAILER_CATALOG.some(x=>x.id==='wilson-car-trailer'));
 assert.ok(TRAILER_CATALOG.some(x=>x.id==='steel-drop-deck-trailer'));
});
