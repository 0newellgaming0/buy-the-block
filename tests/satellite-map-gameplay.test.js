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

import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');

test('satellite viewer preserves all three source maps and provides live district and mission hosts',()=>{
 const start=html.indexOf('id="city-satellite-map"');
 const end=html.indexOf('id="city-neighborhood"',start);
 assert.ok(start>=0&&end>start);
 const page=html.slice(start,end);
 for(const file of ['satellite_overview01.png','satellite_overview02.png','satellite_overview05.png']){assert.ok(page.includes('assets/maps/'+file));assert.ok(page.includes('class=\"satellite-map-fullsize\" href=\"assets/maps/'+file+'\"'));}
 assert.match(page,/id="satellite-district-directory"/);
 assert.match(page,/id="satellite-mission-destinations"/);
 assert.match(page,/landmark pins are withheld|not drawn as map pins/i);
});

test('satellite viewer renders existing travel, explore, loot and mission actions from career state',()=>{
 assert.match(app,/function renderSatelliteDistrictDirectory\(s\)/);
 assert.match(app,/getCityExplorationOverview\(s\)/);
 assert.match(app,/data-action="travel"/);
 assert.match(app,/data-action="explore"/);
 assert.match(app,/data-action="searchCityLoot"/);
 assert.match(app,/data-action="acceptMission"/);
 assert.match(app,/renderSatelliteDistrictDirectory\(s\);/);
});

test('satellite map presentation does not invent image-relative landmark coordinates',()=>{
 assert.doesNotMatch(html,/data-map-(?:x|y|lng|lat)=/i);
});

test('player README and application metadata identify satellite overview version 1.2.77',async()=>{
 const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8');
 const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
 const lock=JSON.parse(readFileSync(new URL('../package-lock.json',import.meta.url),'utf8'));
 assert.match(readme,/^# BUY THE BLOCK 1\.2\.77/m);
 assert.match(readme,/Satellite overview maps/);
 assert.equal(pkg.version,'1.2.77');
 assert.equal(lock.version,'1.2.77');
 assert.equal(lock.packages[''].version,'1.2.77');
 assert.match(html,/<title>BUY THE BLOCK 1\.2\.77<\/title>/);
 assert.match(html,/BUY THE BLOCK · <a[^>]*>1\.2\.77<\/a>/);
});
