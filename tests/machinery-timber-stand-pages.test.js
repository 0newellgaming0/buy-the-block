import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {FORESTRY_AREAS} from '../src/content/catalogs/forestry.js';
import {MACHINERY_ASSETS} from '../src/content/catalogs/uploaded-assets.js';
import {createInitialState} from '../src/core/state.js';
import {chopWood} from '../src/systems/forestry.js';
import {buyMachinery} from '../src/systems/machinery.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');

test('all non-trailer uploaded machinery PNGs are present in the marketplace catalog with resolvable source images',()=>{
 const uploaded=MACHINERY_ASSETS.filter(x=>x.folder==='machinery'&&!/trailer|flatbed|steelDropDeck/i.test(x.file));
 assert.ok(uploaded.length>=40,'the complete non-transport machinery directory is catalogued');
 for(const asset of uploaded){
  assert.ok(asset.path.startsWith('/assets/machinery/'),asset.file+' path');
  assert.ok(existsSync(new URL('..'+asset.path,import.meta.url)),asset.file+' source image exists');
 }
});

test('machinery marketplace renders compact stacked links with supplied machine artwork',()=>{
 const start=app.indexOf('function renderMachineryMarket(s,category='),end=app.indexOf('\nfunction renderMachineryProfile',start);
 assert.ok(start>=0&&end>start);
 const renderer=app.slice(start,end);
 assert.match(renderer,/MACHINERY_ASSETS/);
 assert.match(renderer,/stacked-link-list machinery-market-list/);
 assert.match(renderer,/stacked-link-card machinery-market-link/);
 assert.match(html,/assets\/machinery\/store_fellerBuncher843L\.png/);
 assert.match(html,/id="market-machinery-catalog"/);
 const machineryLanding=html.slice(html.indexOf('id="market-machinery"'),html.indexOf('id="market-machinery-catalog"'));
 assert.doesNotMatch(machineryLanding,/assets\/environments\/forest\.webp/);
 assert.match(renderer,/catalogIcon\(\{name:asset\.name,image:asset\.path\}\)/);
 assert.match(css,/\.city-directory-icon--image img/);
});

test('Forestry contains only timber stand destinations; processing and machinery use separate systems',()=>{
 const start=app.indexOf('function renderForestry(s)'),end=app.indexOf('\nfunction renderBusinessFixtures',start);
 const renderer=app.slice(start,end);
 assert.match(renderer,/data-timber-stand/);
 assert.match(renderer,/timber-stand-location-hero/);
 assert.match(renderer,/data-timber-stands-back/);
 assert.doesNotMatch(renderer,/data-forestry-category|data-forestry-asset-profile|Forestry machinery|Forestry assets|Lumber processing|sawmill/i);
 assert.doesNotMatch(html.slice(html.indexOf('id="panel-forestry"'),html.indexOf('id="panel-businesses"')),/machinery-market|forestry-assets|Lumber processing/i);
});

test('each timber stand has its own real environment image and a stacked destination card',()=>{
 assert.equal(FORESTRY_AREAS.length,5);
 for(const stand of FORESTRY_AREAS){
  assert.match(stand.image,/^assets\/environments\/forest(?:0[1-4])?\.(?:webp|jpg)$/);
  assert.ok(existsSync(new URL('../'+stand.image,import.meta.url)),stand.id+' environment image');
  assert.ok(stand.yield[1]>=stand.yield[0]);
 }
 assert.match(app,/closest\('\[data-timber-stand\]'\)/);
});

test('purchased machinery persists separately while its configured harvest bonus remains available',()=>{
 const asset=MACHINERY_ASSETS.find(x=>x.folder==='machinery'&&/fellerBuncher/i.test(x.file));
 assert.ok(asset);
 const state=createInitialState();state.player.cash=50000;state.player.stamina=100;state.player.progression.level=99;
 assert.match(buyMachinery(state,asset.id),/added to your machinery inventory/);
 assert.ok(state.machinery.owned.some(x=>x.assetId===asset.id));
 assert.ok(state.forestry.equipment.some(x=>x.assetId===asset.id));
 const result=chopWood(state,'pine-ridge',()=>0);
 assert.match(result,/\+4 logs/);
});
