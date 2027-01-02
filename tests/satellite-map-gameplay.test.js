import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState} from '../src/core/state.js';
import {getCityExplorationOverview} from '../src/systems/city-exploration.js';

test('city exploration overview reflects unlocks, current district and unique cache progress',()=>{
 const state=createInitialState();
 state.player.statistics.exploration.uniqueLocations=['the-bottom','market-row'];
 const overview=getCityExplorationOverview(state);
 assert.equal(overview.summary.total,6);
 assert.equal(overview.summary.unlocked,1);
 assert.equal(overview.summary.discovered,2);
 assert.equal(overview.districts.find(x=>x.id==='the-bottom').current,true);
 assert.equal(overview.districts.find(x=>x.id==='the-bottom').canDiscoverUnique,false);
 assert.equal(overview.districts.find(x=>x.id==='market-row').discovered,true);
 assert.equal(overview.districts.find(x=>x.id==='market-row').canTravel,false);
});

test('mission destinations retain their own area vocabulary and exact location identifiers',()=>{
 const state=createInitialState();
 state.missions.active={id:'active-1',district:'Cedar Park',location:'The Bottom Bus Stop',locationId:'location-003',requester:'A. Brooks',task:'Check the property',risk:'low'};
 state.missions.offers=[{id:'offer-1',district:'East Junction',location:'Juniper Court',locationId:'location-002',requester:'M. Reed',summary:'Help with a community request',risk:'moderate'}];
 const overview=getCityExplorationOverview(state);
 assert.deepEqual(overview.missionAreas.map(x=>x.name),['Cedar Park','East Junction']);
 assert.equal(overview.missionAreas[0].leads[0].location,'The Bottom Bus Stop');
 assert.equal(overview.missionAreas[0].leads[0].locationId,'location-003');
 assert.equal(overview.summary.missionLeads,2);
 assert.equal(overview.districts.find(x=>x.id==='the-bottom').missionLeads,undefined);
});

test('city exploration overview is read-only and does not mutate career progress or missions',()=>{
 const state=createInitialState();
 state.missions.offers=[{id:'offer-1',district:'Market Row',location:'Market Row'}];
 const before=JSON.stringify(state);
 getCityExplorationOverview(state);
 assert.equal(JSON.stringify(state),before);
});

test('locked districts cannot expose travel, scavenging or unique-cache actions',()=>{
 const state=createInitialState();
 const railYards=getCityExplorationOverview(state).districts.find(x=>x.id==='rail-yards');
 assert.equal(railYards.unlocked,false);
 assert.equal(railYards.canTravel,false);
 assert.equal(railYards.canSearch,false);
 assert.equal(railYards.canDiscoverUnique,false);
});
