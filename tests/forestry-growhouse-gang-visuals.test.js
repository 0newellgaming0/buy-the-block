import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInitialState} from '../src/core/state.js';
import {FORESTRY_AREAS} from '../src/content/catalogs/forestry.js';
import {MANIFEST_ITEMS} from '../src/content/catalogs/manifest-expansions.js';
import {DRUG_LABS,LAB_RECIPES,TRADE_GOODS} from '../src/content/catalogs/underground-market.js';
import {buyDrugLab,startLabProduction} from '../src/systems/underground-market.js';
import {chopWood,buyLumberMill,upgradeLumberMill,processLumber} from '../src/systems/forestry.js';
import {assignGangVehicle,returnGangVehicle,autoEquipGang,payGangHospitalBill} from '../src/systems/world-progression.js';


test('growhouse facilities and cultivar outputs use matching catalog artwork',()=>{
 const assetRoot=new URL('../assets/catalog/',import.meta.url);
 const readAsset=name=>readFileSync(new URL(name,assetRoot),'utf8');
 const facilities=DRUG_LABS.filter(x=>x.facility==='growhouse');
 assert.deepEqual(facilities.map(x=>x.id),['pine-growhouse','river-growhouse','industrial-growhouse']);
 for(const facility of facilities){assert.ok(facility.image,facility.id+' needs facility artwork');const svg=readAsset(facility.image.split('/').pop());assert.match(svg,/<svg[^>]+viewBox="0 0 256 256"/);assert.match(svg,/#18251b/);assert.match(svg,/rx="24"/);assert.doesNotMatch(svg,/<text/i);}
 const strains=TRADE_GOODS.filter(x=>x.category==='Cultivated strain');
 assert.deepEqual(strains.map(x=>x.id),['pine-kush','river-haze','midnight-og','citrus-diesel']);
 for(const strain of strains){assert.ok(strain.image,strain.id+' needs its own item artwork');const svg=readAsset(strain.image.split('/').pop());assert.match(svg,/<svg[^>]+viewBox="0 0 256 256"/);assert.match(svg,/#18251b/);assert.match(svg,/rx="24"/);assert.doesNotMatch(svg,/<text/i);}
 for(const id of ['grow-medium','strain-seeds','nutrient-kit']){const item=MANIFEST_ITEMS.find(x=>x.id===id);assert.ok(item?.image,id+' must have catalog artwork');const svg=readAsset(item.image.split('/').pop());assert.match(svg,/#18251b/);assert.match(svg,/rx="24"/);assert.doesNotMatch(svg,/<text/i);}
 const legacyCultivar=readAsset('cultivar-strain.svg'),legacyGrowhouse=readAsset('growhouse.svg');
 assert.match(legacyCultivar,/#18251b/);assert.match(legacyGrowhouse,/#17251c/);
 assert.doesNotMatch(legacyCultivar,/<text/i);assert.doesNotMatch(legacyGrowhouse,/<text/i);
 const worker=readFileSync(new URL('../sw.js',import.meta.url),'utf8');assert.doesNotMatch(worker,/assets\/icons\/ui-icons\.svg/);for(const name of ['cultivar-strain.svg','growhouse.svg','cultivar-pine-kush.svg','cultivar-river-haze.svg','cultivar-midnight-og.svg','cultivar-citrus-diesel.svg','growhouse-pine-ridge.svg','growhouse-riverfront.svg','growhouse-industrial.svg','grow-medium.svg','strain-seeds.svg','nutrient-kit.svg'])assert.ok(worker.includes('assets/catalog/'+name),'Offline precache missing '+name);
});

test('growhouse batches remain separate from lab recipes and enforce facility compatibility',()=>{
 const growhouse=DRUG_LABS.find(x=>x.id==='pine-growhouse'),lab=DRUG_LABS.find(x=>x.id==='starter-lab');
 assert.ok(growhouse&&lab);assert.deepEqual(LAB_RECIPES.filter(x=>x.facility==='growhouse').map(x=>x.output),['pine-kush','river-haze','midnight-og','citrus-diesel']);
 const s=createInitialState();s.player.cash=100000;s.player.progression.level=20;
 buyDrugLab(s,growhouse.id);buyDrugLab(s,lab.id);
 assert.equal(s.undergroundMarket.labs.find(x=>x.id===growhouse.id).facility,'growhouse');
 s.inventory.items=[{id:'strain-seeds',qty:4},{id:'grow-medium',qty:12},{id:'nutrient-kit',qty:8},{id:'lab-catalyst',qty:10},{id:'sealed-cases',qty:10}];
 assert.throws(()=>startLabProduction(s,growhouse.id,'red-crystal-batch'),/requires a lab facility/);
 assert.throws(()=>startLabProduction(s,lab.id,'pine-kush-grow'),/requires a growhouse facility/);
 assert.match(startLabProduction(s,growhouse.id,'pine-kush-grow'),/entered production/);
 assert.match(startLabProduction(s,lab.id,'red-crystal-batch'),/entered production/);
});

import {fightGangRound,updateGangMemberRecovery} from '../src/systems/gang-warfare.js';
import {VEHICLES} from '../src/content/catalogs/rpg.js';
import {CRAFT_RECIPES} from '../src/systems/inventory.js';

test('repeated wood chopping consumes stamina and adds persistent log inventory',()=>{
 const s=createInitialState();s.player.stamina=30;assert.ok(FORESTRY_AREAS.every(area=>area.staminaCost===1));
 const first=chopWood(s,'pine-ridge',()=>0.99),second=chopWood(s,'pine-ridge',()=>0.1);
 assert.match(first,/logs/);assert.match(second,/logs/);
 assert.equal(s.inventory.items.find(x=>x.id==='wood-logs').qty,3);
 assert.equal(s.forestry.logsChopped,2);assert.equal(s.forestry.totalLogs,3);
 assert.equal(s.player.stamina,28);
});
test('logs are required by multiple carpentry, outdoor and tool recipes',()=>{
 const outputs=['side-table','folding-chair','bedroll','hammer','hand-saw'];
 for(const id of outputs){const recipe=CRAFT_RECIPES.find(x=>x.output===id);assert.ok(recipe,`Missing recipe for ${id}`);assert.ok(recipe.materials['wood-planks']>0||recipe.materials['wood-boards']>0,`${id} must consume milled lumber`);}
});
test('commercial lumber mill automatically processes logs and scales output with Forestry rank',()=>{
 const s=createInitialState();s.player.cash=50000;s.player.progression.level=10;s.forestry.rank=3;s.inventory.items=[{id:'wood-logs',qty:1}];
 buyLumberMill(s);const result=processLumber(s,s.forestry.lumberMill.lastProcessedAt+600000);
 assert.equal(result.processed,1);assert.equal(s.inventory.items.find(x=>x.id==='wood-logs'),undefined);
 assert.equal(s.inventory.items.find(x=>x.id==='wood-planks').qty,5);assert.equal(s.inventory.items.find(x=>x.id==='wood-boards').qty,4);
 assert.equal(s.forestry.logsMilled,1);
});
test('higher lumber mill tiers process faster and add output per log',()=>{
 const s=createInitialState();s.player.cash=100000;s.player.progression.level=15;s.forestry.rank=4;s.inventory.items=[{id:'wood-logs',qty:1}];
 buyLumberMill(s);upgradeLumberMill(s);assert.equal(s.forestry.lumberMill.tier,2);
 const result=processLumber(s,s.forestry.lumberMill.lastProcessedAt+540000);
 assert.equal(result.processed,1);assert.equal(s.inventory.items.find(x=>x.id==='wood-planks').qty,7);assert.equal(s.inventory.items.find(x=>x.id==='wood-boards').qty,6);
});
test('home wood planer processes one log more slowly at the current home',async()=>{
 const s=createInitialState();s.player.cash=10000;s.inventory.items=[{id:'wood-logs',qty:1}];
 const {upgradeHome}=await import('../src/systems/property.js');
 upgradeHome(s,'wood-planer');
 const start=Date.now();processLumber(s,start);const first=processLumber(s,start+1799999);assert.equal(first.processed,0);
 const next=processLumber(s,start+1800000);assert.equal(next.processed,1);
 assert.equal(s.inventory.items.find(x=>x.id==='wood-planks').qty,3);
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
test('forestry destination is present in the gameplay interface',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 assert.match(html,/id="panel-forestry"/);assert.match(html,/data-tab="forestry"/);
 assert.match(html,/id="forestry-workspace"/);assert.match(app,/data-action="chopWood"/);assert.match(app,/data-action="buyLumberMill"/);assert.doesNotMatch(app,/millLumber|LUMBER_RECIPES/);
});

test('ready gang members all contribute even when earlier roster members are recovering',()=>{
 const s=createInitialState();s.player.energy=20;s.gangs.formed=true;
 s.gangs.roster=Array.from({length:6},(_,i)=>({id:'crew-'+i,name:'Fighter '+i,role:'gangster',level:1,rank:1,attack:13,defense:10,speed:8,morale:12,maxHealth:100,currentHealth:i<2?0:100,health:i<2?0:100,status:i<2?'hospitalized':'available',hospitalized:i<2,equipment:{}}));
 s.gangs.battle={district:'Market Row',rivalName:'Vale Crew',enemyStrength:1,round:0,score:0,enemyMorale:100,playerHealth:100,playerTactics:[],npcResponses:[],log:[]};
 fightGangRound(s,'attack',()=>0.5);
 for(let i=2;i<6;i++)assert.equal(s.gangs.roster[i].combatStats.rounds,1,'each ready member should receive fight participation credit');
 assert.equal(s.gangs.roster[0].combatStats,undefined);assert.equal(s.gangs.roster[1].combatStats,undefined);
});
test('gang members recover naturally and hospital payment restores full health',()=>{
 const s=createInitialState();s.player.cash=10000;
 s.gangs.roster=[{id:'crew-hospital',name:'Injured Member',role:'gangster',maxHealth:100,currentHealth:0,health:0,status:'hospitalized',hospitalized:true,healthUpdatedAt:Date.now()-5*60*1000,healthRemainderMs:0}];
 updateGangMemberRecovery(s);
 assert.equal(s.gangs.roster[0].currentHealth,10);assert.equal(s.gangs.roster[0].status,'recovering');
 const paid=payGangHospitalBill(s,'crew-hospital');
 assert.match(paid,/fully healed/);assert.equal(s.gangs.roster[0].currentHealth,100);assert.equal(s.gangs.roster[0].status,'available');
});
test('forestry rank and level advance with harvesting and unlock ranked timber stands',()=>{
 const s=createInitialState();s.player.progression.level=20;s.player.stamina=100;
 for(let i=0;i<30;i++){chopWood(s,'pine-ridge',()=>0);s.inventory.items=s.inventory.items.filter(x=>x.id!=='wood-logs');}
 assert.ok(s.forestry.level>=4);assert.ok(s.forestry.rank>=2);assert.ok(s.forestry.skillPoints>=3);
 assert.doesNotThrow(()=>chopWood(s,'hardwood-grove',()=>0));
});

test('forestry and navigation retain the restored graphical icon style',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 assert.ok(html.includes('data-tab="forestry">🌲 Forestry & Lumber'));
 assert.ok(html.includes('data-open-tab="forestry"><span class="scope-scene-icon" aria-hidden="true">🌲'));
 assert.ok(html.includes('<span class="nav-toggle-icon" aria-hidden="true">☰</span>'));
 assert.equal(html.includes('ui-icons.svg#'),false);
 assert.ok(app.includes("collapsed?iconMarkup('menu'"));
 for(const icon of ['tree-pine','store','wrench','package'])assert.ok(app.includes("iconMarkup('"+icon+"'"),'Missing forestry glyph '+icon);
 assert.match(app,/PAGE_SECTION_ICONS=PAGE_SECTION_ICON_MAP/);
});
test('finished boards use their own distinct artwork asset',()=>{
 const manifest=readFileSync(new URL('../src/content/catalogs/manifest-expansions.js',import.meta.url),'utf8');
 assert.match(manifest,/id:"wood-boards",image:'\/assets\/catalog\/wood-boards\.svg'/);
});
