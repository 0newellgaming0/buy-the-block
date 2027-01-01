import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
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
 assert.match(app,/class="stacked-link-card home-upgrade-category-link"/);
 assert.match(app,/data-home-upgrade-category=/);
 assert.match(app,/data-home-upgrade-category-page=/);
 assert.match(app,/data-home-upgrade-categories-back/);
 const planer=HOUSING_UPGRADES.find(x=>x.id==='wood-planer');
 assert.equal(planer?.image,'/assets/forestry-lumber/store_tableSaw_PREFAB.png');
 assert.ok(UPLOADED_GAMEPLAY_ASSETS.some(x=>x.path===planer.image),'wood planer artwork must exist in the supplied asset registry');
});

test('commercial lumber mill uses carpentry artwork and forestry history/help disclosures start collapsed',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 assert.match(app,/Commercial Lumber Mill.*store_carpentry\.png/s);
 assert.match(app,/def\.id==='wood-planer'\?'\/assets\/forestry-lumber\/store_tableSaw_PREFAB\.png'/);
 const lumber=app.slice(app.indexOf('const lumber='),app.indexOf('const forestryHelp'));
 assert.doesNotMatch(lumber,/store_tableSaw_PREFAB/,'home-only planer artwork must not be placed on the Forestry workspace');
 assert.match(app,/<details class="card forestry-history-disclosure"><summary>Recent harvests<\/summary>/);
 assert.match(app,/<details class="help-disclosure"><summary>Forestry help<\/summary>/);
 assert.match(app,/<details class="help-disclosure"><summary>Lumber processing help<\/summary>/);
 assert.doesNotMatch(app,/<details class="(?:card )?forestry-history-disclosure"[^>]*open/);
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
