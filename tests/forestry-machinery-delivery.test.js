import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInitialState} from '../src/core/state.js';
import {MACHINERY_ASSETS,ROAD_VEHICLE_ASSETS} from '../src/content/catalogs/uploaded-assets.js';
import {chopWood,buyForestryEquipment} from '../src/systems/forestry.js';
import {generateMission,acceptMission} from '../src/systems/missions.js';
import {TRAILER_CATALOG,vehicleCargoCapacity,buyTrailer} from '../src/systems/vehicles.js';

test('owned forestry machinery increases logs gained from each tree harvest',()=>{
 const base=createInitialState();base.player.stamina=100;
 const equipped=createInitialState();equipped.player.stamina=100;equipped.player.cash=20000;
 const saw=MACHINERY_ASSETS.find(x=>x.folder==='forestry-lumber'&&/frontloader/i.test(x.file));
 assert.ok(saw,'uploaded forestry loader machine asset is cataloged');
 buyForestryEquipment(equipped,saw.id);
 const ordinary=Number(chopWood(base,'pine-ridge',()=>0).match(/\+(\d+) logs/)?.[1]);
 const mechanized=Number(chopWood(equipped,'pine-ridge',()=>0).match(/\+(\d+) logs/)?.[1]);
 assert.ok(mechanized>ordinary);
 assert.equal(mechanized-ordinary,2);
});

test('utility trailer can be purchased and persists its added capacity',()=>{
 const state=createInitialState();state.player.progression.level=12;state.player.cash=20000;
 const trailer=TRAILER_CATALOG.find(x=>x.id==='steel-drop-deck-trailer');
 assert.ok(trailer?.assetId);
 assert.match(buyTrailer(state,trailer.id),/purchased/);
 assert.equal(state.vehicles.trailers[0].capacity,240);
 assert.equal(vehicleCargoCapacity(state,{id:'test-truck',capacity:120}),360);
});

test('machinery marketplace is a dedicated Items Market destination',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 assert.match(html,/data-market-category="machinery"/);
 assert.match(html,/id="market-machinery"/);
 assert.match(html,/id="machinery-market-list"/);
 assert.match(app,/renderMachineryMarket\(s\)/);
 assert.match(app,/\[\.\.\.MACHINERY_ASSETS\]/);
 assert.ok(MACHINERY_ASSETS.some(x=>x.folder==='forestry-lumber'));
 assert.ok(MACHINERY_ASSETS.some(x=>x.folder==='industrial-construction'));
});

test('mission cargo requirements enforce suitable owned road vehicles and trailers',()=>{
 const state=createInitialState();
 const mission=generateMission(state,{context:'logistics_run',random:()=>0,now:1000});
 const dump=ROAD_VEHICLE_ASSETS.find(x=>/dumpTruck/i.test(x.file));
 assert.ok(dump);
 mission.requiredVehicle={class:'dump-truck',capacity:240,trailer:true};
 state.vehicles.owned.push({id:'test-heavy-dump',assetId:dump.id,capacity:200});
 state.missions.offers=[mission];
 assert.throws(()=>acceptMission(state,mission.id),/Steel Drop-Deck Utility Trailer/);
 const trailer=TRAILER_CATALOG.find(x=>x.id==='steel-drop-deck-trailer');
 assert.ok(trailer?.assetId);
 state.vehicles.trailers=[{id:trailer.id,assetId:trailer.assetId,capacity:trailer.capacity}];
 for(const req of mission.requiredItems){const row=state.inventory.items.find(x=>x.id===req.id);if(row)row.qty=Math.max(row.qty,req.quantity);else state.inventory.items.push({id:req.id,qty:req.quantity});}
 assert.ok(vehicleCargoCapacity(state,state.vehicles.owned[0])>=mission.requiredVehicle.capacity);
 assert.doesNotThrow(()=>acceptMission(state,mission.id));
});

test('high-level deliveries require an owned cargo van with sufficient capacity',()=>{
 const state=createInitialState();state.player.progression.level=61;
 const mission=generateMission(state,{context:'delivery',random:()=>0,now:2000});
 assert.ok(mission.quantity>=10);
 assert.equal(mission.requiredVehicle.class,'cargo-van');
 assert.equal(mission.requiredVehicle.trailer,true);
 const van=ROAD_VEHICLE_ASSETS.find(x=>/cargoVan/i.test(x.file));
 assert.ok(van,'cargo van artwork is registered');
 state.missions.offers=[mission];
 assert.throws(()=>acceptMission(state,mission.id),/owned cargo van/);
 state.vehicles.owned.push({id:'test-delivery-cargo-van',assetId:van.id,capacity:100});
 assert.throws(()=>acceptMission(state,mission.id),/Steel Drop-Deck Utility Trailer/);
 const trailer=TRAILER_CATALOG.find(x=>x.id==='steel-drop-deck-trailer');
 state.vehicles.trailers=[{id:trailer.id,assetId:trailer.assetId,capacity:trailer.capacity}];
 for(const req of mission.requiredItems){const row=state.inventory.items.find(x=>x.id===req.id);if(row)row.qty=Math.max(row.qty,req.quantity);else state.inventory.items.push({id:req.id,qty:req.quantity});}
 assert.doesNotThrow(()=>acceptMission(state,mission.id));
});

test('mission delivery quantities scale upward with player level',()=>{
 const low=createInitialState(),high=createInitialState();
 low.player.progression.level=1;high.player.progression.level=31;
 const a=generateMission(low,{context:'logistics_run',random:()=>0,now:1000});
 const b=generateMission(high,{context:'logistics_run',random:()=>0,now:1000});
 const extreme=createInitialState();extreme.player.progression.level=51;
 const c=generateMission(extreme,{context:'logistics_run',random:()=>0,now:1000});
 assert.ok(b.quantity>a.quantity);
 assert.equal(b.requiredVehicle.class,'dump-truck');
 assert.ok(c.quantity>b.quantity);
 assert.equal(c.requiredVehicle.trailer,true);
});

test('machinery excludes buildings, road vehicles, storage fixtures and production factories',()=>{
 const excluded=['commercial-property-business-locations','property-housing','road-vehicles','tools-furniture-auto-parts'];
 assert.equal(MACHINERY_ASSETS.some(x=>excluded.includes(x.folder)),false);
 assert.equal(MACHINERY_ASSETS.some(x=>/cementFactory|ironFactory|oilPlant|refinery|stoneCrusher|debrisCrusher|stoneQuarry|electricBox|electricConnection|waterTank|garageContractor|trailerHouse|yamahaTrailer/i.test(x.file)),false);
});
