import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {HOUSING_CATALOG} from '../src/systems/property.js';
import {createInitialState} from '../src/core/state.js';
import {HOUSING_UPGRADES} from '../src/systems/property.js';
import {UPLOADED_GAMEPLAY_ASSETS} from '../src/content/catalogs/uploaded-assets.js';
import {TRADE_GOODS} from '../src/content/catalogs/underground-market.js';
import {sellTradeGood} from '../src/systems/underground-market.js';
import {hasIcon} from '../src/ui/icons.js';
import {generateMission,MISSION_LAB_PRODUCT_REQUIREMENTS} from '../src/systems/missions.js';

test('home upgrade directory uses registered category and fallback icons',()=>{assert.ok(['dumbbell','shield','house','hammer'].every(hasIcon));});

test('home upgrade directory uses stacked category links and opens categorized upgrade pages',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 assert.match(app,/function renderAmenityGroups\(items\)/);
 assert.match(app,/class="stacked-link-card home-amenity-link"/);
 assert.match(app,/data-open-home-item=/);
 assert.match(app,/Installed & active amenities/);
 assert.match(app,/Available amenities/);
 assert.match(app,/installedAmenities=amenities\.filter\(x=>x\.installed\)/);
 assert.match(app,/availableAmenities=amenities\.filter\(x=>!x\.installed\)/);
 const planer=HOUSING_UPGRADES.find(x=>x.id==='wood-planer');
 assert.equal(planer?.image,'/assets/forestry-lumber/store_tableSaw_PREFAB.png');
 assert.ok(UPLOADED_GAMEPLAY_ASSETS.some(x=>x.path===planer.image),'wood planer artwork must exist in the supplied asset registry');
});

test('Newell Lumber Mill is a business and Forestry remains a timber-stand directory',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 const businesses=await readFile(new URL('../src/content/catalogs/businesses.js',import.meta.url),'utf8');
 const forestryStart=app.indexOf('function renderForestry(s)');
 const forestryEnd=app.indexOf('\nfunction ',forestryStart+1);
 const forestry=app.slice(forestryStart,forestryEnd>0?forestryEnd:app.length);
 assert.match(businesses,/id:'newell-sawmill',name:'Newell Lumber Mill'/);
 assert.match(businesses,/'newell-sawmill':'store_carpentry\.png'/);
 assert.doesNotMatch(forestry,/Lumber processing|Commercial Lumber Mill|store_tableSaw_PREFAB|newell-sawmill/i);
 assert.match(app,/Home Wood Planer is a residential amenity/);
 assert.match(app,/<details class="help-disclosure"><summary>Forestry help<\/summary>/);
 assert.doesNotMatch(app,/<details class="help-disclosure"><summary>Lumber processing help<\/summary>/);
});

test('bulk orders request sellable Night Dust in addition to sealed shipping cases',()=>{
 assert.deepEqual(MISSION_LAB_PRODUCT_REQUIREMENTS.bulk_order,{'sealed-cases':2,'night-dust':1});
 const state=createInitialState();
 const mission=generateMission(state,{context:'bulk_order',random:()=>0,now:1000});
 const requirements=Object.fromEntries(mission.requiredItems.map(x=>[x.id,x.quantity]));
 assert.equal(requirements['sealed-cases'],2);
 assert.equal(requirements['night-dust'],1);
});

test('Night Dust remains a market product the player can sell',()=>{
 assert.ok(TRADE_GOODS.some(x=>x.id==='night-dust'));
 const state=createInitialState();
 state.player.progression.level=4;
 state.inventory.items.push({id:'night-dust',qty:3});
 const before=state.player.cash;
 const result=sellTradeGood(state,'night-dust',2);
 assert.match(result,/Night Dust ×2/);
 assert.equal(state.inventory.items.find(x=>x.id==='night-dust')?.qty,1);
 assert.ok(state.player.cash>before);
});

test('owned residence cards and profiles resolve their original housing artwork',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 const starter=HOUSING_CATALOG.find(x=>x.id==='grandmas-house');
 assert.ok(starter?.image,'starting residence keeps its original image mapping');
 assert.ok(existsSync(new URL('..'+starter.image,import.meta.url)),'starting residence image file exists');
 assert.match(app,/catalogIcon\(HOUSING_CATALOG\.find\(def=>def\.id===a\.id\)\|\|a\)/);
 assert.match(app,/assetProfileHero\(\{\.\.\.HOUSING_CATALOG\.find\(x=>x\.id===home\.id\),\.\.\.home\}/);
});
