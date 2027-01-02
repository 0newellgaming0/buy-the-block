import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const catalog=readFileSync(new URL('../src/content/catalogs/uploaded-assets.js',import.meta.url),'utf8');

test('industrial business profiles link to the machinery market instead of offering machine purchases',()=>{
 const start=app.indexOf('function renderBusinessFixtures');
 const end=app.indexOf('const recipes=businessProductionRecipes(def)',start);
 assert.ok(start>=0&&end>start,'business fixture renderer exists');
 const businessProfile=app.slice(start,end);
 assert.match(businessProfile,/data-open-machinery-market/);
 assert.match(businessProfile,/!machinePattern\.test\(asset\.file\)/);
});

test('the dedicated Items Market machinery page owns industrial machinery purchase controls',()=>{
 const start=app.indexOf('function renderMachineryMarket');
 const end=app.indexOf('function renderExpansion',start);
 assert.ok(start>=0&&end>start,'machinery market renderer exists');
 const market=app.slice(start,end);
 assert.match(market,/\[\.\.\.MACHINERY_ASSETS\]/);
 assert.match(app,/data-action="buyIndustrialEquipment"/);
 assert.match(app,/data-action="buyForestryEquipment"/);
 assert.match(market,/stacked-link-card machinery-market-link/);
 assert.match(app,/asset\.folder==='machinery'/);
});

test('machinery catalog includes industrial utility and work-machine families',()=>{
 assert.match(catalog,/electricBox\|electricConnection\|electricalOutside\|electricityHouse/);
 assert.match(catalog,/cementMixer\|crane\|debrisCrusher\|stoneCrusher/);
 assert.match(catalog,/frontloader\|wheelLoader\|circularSaw\|tableSaw/);
});
