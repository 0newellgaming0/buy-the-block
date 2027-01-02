import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState} from '../src/core/state.js';
import {searchCityLoot} from '../src/systems/world-progression.js';

test('city searches cost exactly four stamina and do not retain a search history',()=>{
 const state=createInitialState();state.player.stamina=20;
 const message=searchCityLoot(state,'the-bottom','local',()=>.4);
 assert.equal(state.player.stamina,16);
 assert.match(message,/City search in The Bottom/);
 assert.deepEqual(state.worldSearch.history,[]);
});
test('unique city discoveries use player progression statistics and are not duplicated',()=>{
 const state=createInitialState();state.player.stamina=20;
 searchCityLoot(state,'the-bottom','unique',()=>.4);
 assert.equal(state.player.stamina,16);
 assert.deepEqual(state.player.statistics.exploration.uniqueLocations,['the-bottom']);
 assert.equal(state.player.statistics.exploration.uniqueDiscoveries,1);
 searchCityLoot(state,'the-bottom','unique',()=>.4);
 assert.equal(state.player.stamina,12);
 assert.deepEqual(state.player.statistics.exploration.uniqueLocations,['the-bottom']);
 assert.equal(state.player.statistics.exploration.uniqueDiscoveries,1);
 assert.deepEqual(state.worldSearch.history,[]);
});
test('city search refuses to run when the player cannot pay four stamina',()=>{
 const state=createInitialState();state.player.stamina=3;
 assert.throws(()=>searchCityLoot(state,'the-bottom','local'),/requires 4 stamina/i);
 assert.equal(state.player.stamina,3);
});

test('legacy unique discoveries migrate to player progression and legacy search history is cleared',()=>{
 const state=createInitialState();state.player.stamina=20;
 state.worldSearch={history:[{method:'unique',district:'The Bottom'},{method:'local',district:'The Bottom'}]};
 searchCityLoot(state,'the-bottom','local',()=>.4);
 assert.deepEqual(state.player.statistics.exploration.uniqueLocations,['the-bottom']);
 assert.equal(state.player.statistics.exploration.uniqueDiscoveries,1);
 assert.deepEqual(state.worldSearch.history,[]);
});

test('city loot cannot be searched in a progression-locked district',()=>{
 const state=createInitialState();state.player.stamina=20;
 assert.throws(()=>searchCityLoot(state,'the-cut','local',()=>.4),/must unlock The Cut/i);
 assert.equal(state.player.stamina,20);
 assert.deepEqual(state.player.statistics.exploration.uniqueLocations,[]);
});
test('city loot rejects unknown district identifiers without spending stamina',()=>{
 const state=createInitialState();state.player.stamina=20;
 assert.throws(()=>searchCityLoot(state,'unknown-district','local',()=>.4),/District not found/i);
 assert.equal(state.player.stamina,20);
});

test('city loot prioritizes missing supplies from offered missions',()=>{
 const state=createInitialState();state.player.stamina=20;
 state.missions.offers=[{id:'supply-lead',requiredItems:[{id:'snack-pack',quantity:3}]}];
 const message=searchCityLoot(state,'the-bottom','local',()=>.4);
 assert.match(message,/snack-pack ×1/);
 assert.equal(state.inventory.items.find(x=>x.id==='snack-pack')?.qty,1);
 assert.equal(state.player.stamina,16);
});
