import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState,normalizeState} from '../src/core/state.js';
import {encodeSave,decodeSave} from '../src/core/persistence.js';
import {FS25_COMPANION_EXPORT_SCHEMA,importFS25CompanionExport,exportBuyTheBlockCompanionLink} from '../src/systems/fs25-companion.js';

const exportFixture=()=>({
 schema:FS25_COMPANION_EXPORT_SCHEMA,schemaVersion:1,sourceVersion:'1.0.0.2',exportedAt:'2027-01-01T21:00:00.000Z',
 savegame:{slot:2,displayName:'savegame2',savegameVersion:'1.15.0.0',mapId:'riverbend',mapTitle:'Riverbend Springs',playTimeHours:120.5},
 farm:{farmId:3,name:'North Meadow Farm',money:1250000,loan:250000,color:'#72a9d2'},
 farmland:[{id:12,farmId:3,name:'North Meadow',hectares:null,purchasePrice:null},{id:13,farmId:7,name:'Other Farm Land'}],
 productions:[{placeable:'sawmill.xml',productionId:'planks',status:'running',ownerFarmId:'3'},{placeable:'other.xml',productionId:'grain',status:'running',ownerFarmId:'7'}],
 storage:[{placeable:'silo.xml',fillType:'WHEAT',fillLevel:12000,farmId:'3'},{placeable:'shared.xml',fillType:'BARLEY',fillLevel:5000,farmId:null}],
 fields:[{id:12,fruitType:'WHEAT',growthState:'GROWING',weedState:'NONE',limeLevel:'NEEDED',plowLevel:'DONE'}],
 vehicles:[{fileName:'tractor.xml',farmId:3}],implements:[{fileName:'plow.xml',farmId:3}]
});

test('FS25 Companion import keeps the selected farm as a separate read-only context',()=>{
 const state=createInitialState();state.player.cash=4321;state.player.bank=7654;state.player.progression.level=9;state.vehicles.owned=[{id:'existing-car'}];
 const before={cash:state.player.cash,bank:state.player.bank,level:state.player.progression.level,vehicles:structuredClone(state.vehicles.owned),businesses:structuredClone(state.businessAssets)};
 const result=importFS25CompanionExport(state,exportFixture(),{now:Date.parse('2027-01-02T03:00:00Z')});
 assert.equal(result.farmName,'North Meadow Farm');assert.equal(result.mapTitle,'Riverbend Springs');
 assert.equal(state.fs25Companion.farm.money,1250000);assert.equal(state.fs25Companion.farm.loan,250000);
 assert.equal(state.fs25Companion.farmland.length,1);assert.equal(state.fs25Companion.productions.length,1);assert.equal(state.fs25Companion.storage.length,2);
 assert.equal(state.fs25Companion.fields[0].ownershipVerified,false);
 assert.equal(state.player.cash,before.cash);assert.equal(state.player.bank,before.bank);assert.equal(state.player.progression.level,before.level);
 assert.deepEqual(state.vehicles.owned,before.vehicles);assert.deepEqual(state.businessAssets,before.businesses);
 assert.deepEqual(state.fs25Companion.integrationBoundary,{vehiclesImported:false,implementsImported:false,placeablesLinked:false,fs25SaveWritten:false});
});

test('unverified ownership remains unverified and no missing FS25 fields are invented',()=>{
 const state=createInitialState();const payload=exportFixture();payload.productions=[{placeable:'unknown.xml',productionId:null,status:null,ownerFarmId:null}];payload.storage=[{placeable:'shared.xml',fillType:'BARLEY',fillLevel:1,farmId:null}];
 importFS25CompanionExport(state,payload);
 assert.equal(state.fs25Companion.productions[0].ownershipVerified,false);
 assert.equal(state.fs25Companion.storage[0].ownershipVerified,false);
 assert.equal(state.fs25Companion.farmland[0].hectares,null);
 assert.equal(state.fs25Companion.storage[0].capacity,undefined);
});

test('FS25 Companion importer rejects unrelated or unsupported payloads',()=>{
 const state=createInitialState();
 assert.throws(()=>importFS25CompanionExport(state,{schema:'unrelated',schemaVersion:1}),/not a supported FS25 Companion export/);
 const invalid=exportFixture();delete invalid.farm;
 assert.throws(()=>importFS25CompanionExport(state,invalid),/valid selected farm/);
});

test('FS25 Companion snapshot survives normal BUY THE BLOCK save round trips',()=>{
 const state=createInitialState();importFS25CompanionExport(state,exportFixture());
 const restored=decodeSave(encodeSave(state));
 assert.equal(restored.fs25Companion.farm.name,'North Meadow Farm');
 assert.equal(restored.fs25Companion.savegame.mapId,'riverbend');
 assert.equal(restored.fs25Companion.farmland[0].id,12);
});

test('BUY THE BLOCK link export carries progression but excludes all vehicle and implement links',()=>{
 const state=createInitialState();state.player.name='Jordan Brooks';state.player.progression.level=22;importFS25CompanionExport(state,exportFixture());
 const payload=exportBuyTheBlockCompanionLink(state,{now:Date.parse('2027-01-02T04:00:00Z')});
 assert.equal(payload.schema,'buy-the-block.fs25-companion-link');
 assert.equal(payload.player.level,22);
 assert.equal(payload.linkedFS25Farm.farm.farmId,3);
 assert.equal(payload.boundaries.vehicleLinking,false);
 assert.equal(payload.boundaries.implementLinking,false);
 assert.equal(payload.boundaries.writesToFS25Save,false);
 assert.equal('vehicles' in payload,false);assert.equal('implements' in payload,false);
});

test('legacy saves without a linked FS25 farm normalize safely',()=>{
 const state=normalizeState({player:{cash:100},settings:{}});
 assert.equal(state.fs25Companion,null);
});
