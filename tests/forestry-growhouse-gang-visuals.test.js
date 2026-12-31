import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInitialState} from '../src/core/state.js';
import {chopWood,millLumber} from '../src/systems/forestry.js';
import {DRUG_LABS,LAB_RECIPES} from '../src/content/catalogs/underground-market.js';
import {buyDrugLab,startLabProduction} from '../src/systems/underground-market.js';
import {assignGangVehicle,returnGangVehicle,autoEquipGang} from '../src/systems/world-progression.js';
import {VEHICLES} from '../src/content/catalogs/rpg.js';
import {CRAFT_RECIPES} from '../src/systems/inventory.js';

test('repeated wood chopping consumes stamina and adds persistent log inventory',()=>{
 const s=createInitialState();s.player.stamina=30;
 const first=chopWood(s,'pine-ridge',()=>0.99),second=chopWood(s,'pine-ridge',()=>0.1);
 assert.match(first,/logs/);assert.match(second,/logs/);
 assert.equal(s.inventory.items.find(x=>x.id==='wood-logs').qty,3);
 assert.equal(s.forestry.logsChopped,2);assert.equal(s.forestry.totalLogs,3);
 assert.equal(s.player.stamina,26);
});
test('logs are required by multiple carpentry, outdoor and tool recipes',()=>{\n const outputs=['side-table','folding-chair','bedroll','hammer','hand-saw'];\n for(const id of outputs){const recipe=CRAFT_RECIPES.find(x=>x.output===id);assert.ok(recipe,`Missing recipe for ${id}`);assert.ok(recipe.materials['wood-logs']>0,`${id} must consume harvested logs`);}\n});\ntest('lumber milling converts logs into finished planks with capacity-aware inventory',()=>{
 const s=createInitialState();s.inventory.items=[{id:'wood-logs',qty:4}];
 const message=millLumber(s,'mill-softwood');
 assert.match(message,/finished plank/);assert.equal(s.inventory.items.find(x=>x.id==='wood-logs').qty,2);
 assert.equal(s.inventory.items.find(x=>x.id==='wood-planks').qty,1);
});
test('growhouse facilities only expose and accept fictional strain recipes',()=>{
 const growhouse=DRUG_LABS.find(x=>x.facility==='growhouse');assert.ok(growhouse);
 const strainRecipes=LAB_RECIPES.filter(x=>x.facility==='growhouse');
 assert.deepEqual(strainRecipes.map(x=>x.output),['pine-kush','river-haze','midnight-og','citrus-diesel']);
 const s=createInitialState();s.player.cash=100000;s.player.progression.level=15;
 buyDrugLab(s,growhouse.id);const lab=s.undergroundMarket.labs.find(x=>x.id===growhouse.id);
 assert.equal(lab.facility,'growhouse');
 s.inventory.items=[{id:'strain-seeds',qty:2},{id:'grow-medium',qty:4},{id:'nutrient-kit',qty:3}];
 assert.match(startLabProduction(s,growhouse.id,'citrus-diesel-grow'),/entered production/);
 assert.equal(s.undergroundMarket.production[0].recipeId,'citrus-diesel-grow');
});
test('gang vehicle assignment and return preserve the actual owned vehicle record',()=>{
 const s=createInitialState(),vehicle=VEHICLES.find(x=>x.id==='sport-coupe')||VEHICLES[0];
 s.gangs.roster=[{id:'crew-1',name:'Crew Member',equipment:{}}];s.vehicles.owned=[{id:vehicle.id,condition:83,fuel:72}];s.vehicles.active=vehicle.id;
 assignGangVehicle(s,'crew-1',vehicle.id);
 assert.equal(s.gangs.roster[0].vehicleId,vehicle.id);assert.equal(s.vehicles.owned.length,0);
 assert.equal(s.gangs.roster[0].vehicleRecord.condition,83);
 returnGangVehicle(s,'crew-1');
 assert.equal(s.vehicles.owned[0].id,vehicle.id);assert.equal(s.vehicles.owned[0].condition,83);
});
test('auto-equip assignments are retained on gang members and rendered with catalog artwork',()=>{
 const s=createInitialState();s.gangs.roster=[{id:'crew-1',name:'Crew Member',equipment:{}}];
 s.inventory.items=[{id:'work-gloves',qty:1}];
 autoEquipGang(s);assert.equal(s.gangs.roster[0].equipment.hands,'work-gloves');
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 assert.match(app,/gang-roster-visuals/);assert.match(app,/gang-assigned-vehicle-art/);
 assert.match(app,/catalogIcon\(item\|\|\{name:id\}\)/);
});
test('forestry and growhouse destinations are present in the gameplay interface',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 assert.match(html,/id="panel-forestry"/);assert.match(html,/data-tab="forestry"/);
 assert.match(html,/id="forestry-workspace"/);assert.match(app,/data-action="chopWood"/);
 assert.match(app,/r\.facility\|\|'lab'\)===\(l\.facility\|\|'lab'\)/);
});
