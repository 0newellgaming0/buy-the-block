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

import {MAPS} from '../src/systems/satellite-map.js';
import {RACE_TRACKS} from '../src/systems/racing.js';
import {searchCityLoot} from '../src/systems/world-progression.js';

test('satellite map engine provides three distinct geographic configurations over the original images',()=>{
 assert.deepEqual(Object.keys(MAPS),['antelope-valley','talladega','transylvania']);
 assert.equal(MAPS['antelope-valley'].image,'assets/maps/satellite_overview01.png');
 assert.equal(MAPS.talladega.image,'assets/maps/satellite_overview02.png');
 assert.equal(MAPS.transylvania.image,'assets/maps/satellite_overview05.png');
 for(const map of Object.values(MAPS)){
  assert.ok(map.features.length>0);
  assert.ok(map.alt.length>20);
  assert.ok(map.caption.length>10);
  for(const feature of map.features){
   assert.ok(['fields','roads','buildings','water','woodland'].includes(feature.type));
   assert.ok(feature.id&&feature.label&&feature.shape);
  }
 }
});

test('satellite viewer exposes one map canvas, map switching, zoom and generic geographic layers',()=>{
 const start=html.indexOf('id="city-satellite-map"');
 const end=html.indexOf('id="city-neighborhood"',start);
 assert.ok(start>=0&&end>start);
 const page=html.slice(start,end);
 assert.match(page,/id="satellite-map-workspace"/);
 assert.match(page,/data-satellite-viewport/);
 assert.match(page,/data-satellite-stage/);
 assert.match(page,/data-satellite-overlay/);
 for(const id of ['antelope-valley','talladega','transylvania'])assert.ok(page.includes('data-satellite-map="'+id+'"'));
 for(const layer of ['fields','roads','buildings','water','woodland'])assert.ok(page.includes('data-satellite-layer="'+layer+'"'));
 assert.doesNotMatch(page,/satellite-overview-card|satellite-exploration-panel|satellite-district-directory|satellite-mission-destinations/);
});

test('map configurations use generic gameplay geography and contain no real-world business or venue listings',()=>{
 const serialized=JSON.stringify(MAPS).toLowerCase();
 assert.doesNotMatch(serialized,/business|commercial|store|shop|venue|company|restaurant|landmark/);
 assert.ok(MAPS.talladega.features.some(x=>x.type==='roads'&&x.label==='Racing circuit'&&x.interaction==='car-race-entry'));
 const talladega=RACE_TRACKS.find(x=>x.id==='talladega-superspeedway');
 assert.ok(talladega,'Talladega map track must use the existing racing catalog');
 assert.equal(talladega.length,4.28);
 assert.equal(talladega.surface,'asphalt');
 assert.ok(MAPS['antelope-valley'].features.some(x=>x.type==='fields'));
 assert.ok(MAPS.transylvania.features.some(x=>x.type==='water'));
});


test('generic map building-area searches reuse the existing loot and inventory progression system',()=>{
 const state=createInitialState();state.player.stamina=20;
 const beforeUnique=[...state.player.statistics.exploration.uniqueLocations];
 const message=searchCityLoot(state,{locationId:'current',method:'local',mapLocation:{mapId:'antelope-valley',mapName:'Antelope Valley',featureId:'av-buildings-east',featureType:'buildings',label:'Building area'}},undefined,()=>.4);
 assert.equal(state.player.stamina,16);
 assert.match(message,/Map area search at Antelope Valley · Building area/);
 assert.equal(state.player.statistics.exploration.mapSearches.length,1);
 assert.equal(state.player.statistics.exploration.mapSearches[0].featureId,'av-buildings-east');
 assert.deepEqual(state.player.statistics.exploration.uniqueLocations,beforeUnique);
 assert.ok(state.inventory.items.some(item=>item.foundAt==='Antelope Valley · Building area'||item.lastFoundAt==='Antelope Valley · Building area'));
});

test('map loot search rejects non-building map features before spending stamina',()=>{
 const state=createInitialState();state.player.stamina=20;
 assert.throws(()=>searchCityLoot(state,{locationId:'current',mapLocation:{mapId:'transylvania',featureId:'tr-field-1',featureType:'fields',label:'Field area 01'}},undefined,()=>.4),/generic building area/);
 assert.equal(state.player.stamina,20);
});

test('satellite map selection emits a stable generic feature event without changing career state',()=>{
 const source=readFileSync(new URL('../src/systems/satellite-map.js',import.meta.url),'utf8');
 assert.match(source,/btb:satellite-map-select/);
 assert.match(source,/featureType:feature.type/);
 assert.match(source,/mapId:activeMap/);
 assert.match(source,/interaction:feature\.interaction\|\|null/);
 assert.match(app,/detail\.mapId==='talladega'&&detail\.interaction==='car-race-entry'/);
 assert.doesNotMatch(source,/engine\.state|localStorage|indexedDB|fetch\(/);
});

test('player README and application metadata identify satellite overview version 1.2.78',async()=>{
 const readme=readFileSync(new URL('../README.md',import.meta.url),'utf8');
 const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
 const lock=JSON.parse(readFileSync(new URL('../package-lock.json',import.meta.url),'utf8'));
 assert.match(readme,/^# BUY THE BLOCK 1\.2\.78/m);
 assert.match(readme,/Satellite overview maps/);
 assert.equal(pkg.version,'1.2.78');
 assert.equal(lock.version,'1.2.78');
 assert.equal(lock.packages[''].version,'1.2.78');
 assert.match(html,/<title>BUY THE BLOCK 1\.2\.78<\/title>/);
 assert.match(html,/BUY THE BLOCK · <a[^>]*>1\.2\.78<\/a>/);
});


test('regional map configurations preserve their distinct terrain and geographic emphasis',()=>{
 const av=MAPS['antelope-valley'],tal=MAPS.talladega,tr=MAPS.transylvania;
 assert.match(av.alt,/irrigated fields.*desert terrain.*roads.*development areas/i);
 assert.ok(av.features.some(x=>x.type==='water'),'Antelope Valley exposes water management geography');
 assert.ok(av.features.some(x=>x.type==='fields'),'Antelope Valley exposes irrigated field areas');
 assert.ok(av.features.some(x=>x.type==='buildings'),'Antelope Valley exposes generic development areas');
 assert.ok(tal.features.some(x=>x.type==='roads'&&x.label==='Racing circuit'),'Talladega retains the circuit as a road/track feature');
 assert.ok(tal.features.some(x=>x.type==='buildings'),'Talladega uses generic facility areas');
 assert.ok(tal.features.some(x=>x.type==='woodland'),'Talladega includes wooded terrain');
 assert.ok(tr.features.some(x=>x.type==='water'&&/river|drainage/i.test(x.label)),'Transylvania includes river and drainage features');
 assert.ok(tr.features.some(x=>x.type==='fields'),'Transylvania exposes agricultural field areas');
 assert.ok(tr.features.some(x=>x.type==='woodland'),'Transylvania includes wooded river margins');
});

test('generic field and building overlays do not imply farms, ownership or real-world businesses',()=>{
 for(const map of Object.values(MAPS)){
  for(const feature of map.features){
   assert.equal(feature.businessId,undefined);
   assert.equal(feature.ownerId,undefined);
   assert.equal(feature.cropId,undefined);
   if(feature.type==='fields')assert.equal(feature.interaction,undefined,'field overlays do not invent a farm lifecycle');
   if(feature.type==='buildings')assert.match(feature.label,/building area/i,'building areas remain generic geographic regions');
  }
 }
});
