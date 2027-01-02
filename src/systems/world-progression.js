import {ITEMS,WEAPONS,VEHICLES} from '../content/catalogs/rpg.js';
import {DISTRICTS} from '../content/catalogs/rpg.js';
import {TRADE_GOODS} from '../content/catalogs/underground-market.js';
import {spend,earn} from './economy.js';
import {awardXp} from './progression.js';

const gear=[...ITEMS,...WEAPONS].filter(x=>x.type==='equipment'||x.slot==='weapon');
const scoreGear=item=>{const b=item?.bonus||{};return (Number(b.combat)||0)*3+(Number(b.attack)||0)*3+(Number(b.defense)||0)*2+(Number(b.speed)||0)*2+Object.entries(b).reduce((n,[k,v])=>n+(['combat','attack','defense','speed'].includes(k)?0:Math.max(0,Number(v)||0)*.1),0)+(Number(item?.price)||0)*.0001;};
const ensure=(s)=>{s.worldSearch??={history:[],discovered:{}};s.gangs??={formed:false,roster:[]};s.gangs.roster??=[];s.undergroundMarket??={prices:{},labs:[],production:[]};s.undergroundMarket.labs??=[];s.undergroundMarket.production??=[];return s;};
export function assignGangVehicle(s,memberId,vehicleId){ensure(s);const member=s.gangs.roster.find(x=>x.id===memberId),idx=s.vehicles.owned.findIndex(x=>x.id===vehicleId);if(!member)throw new Error('Gang member not found.');if(idx<0)throw new Error('That vehicle is not in your garage.');if(member.vehicleId)throw new Error('Return the member’s currently assigned vehicle first.');const vehicle=s.vehicles.owned[idx],definition=VEHICLES.find(v=>v.id===vehicleId);member.vehicleId=vehicleId;member.vehicleRecord={...(definition||{}),...vehicle,id:vehicleId};s.vehicles.owned.splice(idx,1);if(s.vehicles.active===vehicleId)s.vehicles.active=s.vehicles.owned[0]?.id||null;return `${member.name} has been assigned the vehicle. It is now managed by that gang member and no longer appears in your garage.`;}
export function returnGangVehicle(s,memberId){const m=s.gangs?.roster?.find(x=>x.id===memberId);if(!m?.vehicleId)throw new Error('This member has no assigned vehicle.');if(s.vehicles.owned.some(x=>x.id===m.vehicleId))throw new Error('Vehicle is already in your garage.');s.vehicles.owned.push({...m.vehicleRecord,id:m.vehicleId});const id=m.vehicleId;delete m.vehicleId;delete m.vehicleRecord;return `Vehicle ${id} returned to your garage.`;}
export function autoEquipGang(s){ensure(s);const available=s.inventory.items||[],slots=[...new Set(gear.map(x=>x.slot).filter(Boolean))];const owned=()=>available.flatMap(row=>Array.from({length:Math.max(0,Number(row.qty)||0)},()=>row.id));let assigned=0;for(const member of s.gangs.roster){member.equipment??={};for(const slot of slots){const candidates=owned().map(id=>gear.find(g=>g.id===id&&g.slot===slot)).filter(Boolean).sort((a,b)=>scoreGear(b)-scoreGear(a));const best=candidates[0];if(!best)continue;const old=member.equipment[slot];if(old===best.id)continue;if(old){const row=available.find(x=>x.id===old);if(row)row.qty++;else available.push({id:old,qty:1});}const row=available.find(x=>x.id===best.id);if(!row||row.qty<1)continue;row.qty--;member.equipment[slot]=best.id;assigned++;}}s.inventory.items=available.filter(x=>x.qty>0);return `Auto-equipped ${assigned} strongest available equipment assignments across ${s.gangs.roster.length} gang members.`;}
export function payGangHospitalBill(s,memberId){const m=s.gangs?.roster?.find(x=>x.id===memberId);if(!m)throw new Error('Gang member not found.');const maxHealth=Math.max(1,Number(m.maxHealth)||Number(m.health)||100),currentHealth=Math.max(0,Number(m.currentHealth??m.health)||0),missing=Math.max(0,maxHealth-currentHealth);if(missing===0)throw new Error('This gang member is already fully recovered.');const bill=Math.max(75,Math.round(missing*5));spend(s,bill,`Hospital treatment: ${m.name}`);m.maxHealth=maxHealth;m.currentHealth=maxHealth;m.health=maxHealth;m.condition=100;m.status='available';m.hospitalized=false;m.hospitalBill=0;m.healthUpdatedAt=Date.now();m.healthRemainderMs=0;m.hospitalBillPaidAt=Date.now();return `${m.name} was fully healed. Hospital bill: ${bill}.`;}
export function searchCityLoot(s,locationId='current',method='local',random=Math.random){
 ensure(s);
 if(locationId==='unique'){method='unique';locationId='current';}
 let mapLocation=null;
 if(locationId&&typeof locationId==='object'){method=locationId.method||'local';mapLocation=locationId.mapLocation&&typeof locationId.mapLocation==='object'?locationId.mapLocation:null;locationId=locationId.locationId||'current';}
 if(mapLocation){
  mapLocation={mapId:String(mapLocation.mapId||'').slice(0,64),mapName:String(mapLocation.mapName||'').slice(0,64),featureId:String(mapLocation.featureId||'').slice(0,100),featureType:String(mapLocation.featureType||''),label:String(mapLocation.label||'').slice(0,100)};
  if(!mapLocation.mapId||!mapLocation.featureId||mapLocation.featureType!=='buildings')throw new Error('Map loot searches require a generic building area.');
 }
 const requestedDistrict=locationId==='current'?null:DISTRICTS.find(d=>d.id===locationId||d.name===locationId);
 if(locationId!=='current'&&!requestedDistrict)throw new Error('District not found.');
 const district=requestedDistrict||DISTRICTS.find(d=>d.name===s.player.district)||DISTRICTS[0];
 const level=Number(s.player.progression?.level)||1,streetRep=Number(s.player.progression?.streetRep)||0;
 if(level<district.unlockLevel||streetRep<district.unlockRep)throw new Error(`You must unlock ${district.name} before searching it.`);
 if(s.player.stamina<4)throw new Error('Searching the city requires 4 stamina.');
 s.player.stamina-=4;
 const stats=s.player.statistics||(s.player.statistics={}),exploration=stats.exploration||(stats.exploration={uniqueLocations:[],uniqueDiscoveries:0});
 exploration.uniqueLocations=Array.isArray(exploration.uniqueLocations)?exploration.uniqueLocations:[];
 for(const prior of s.worldSearch.history||[]){if(prior.method!=='unique')continue;const priorDistrict=DISTRICTS.find(x=>x.name===prior.district);const id=priorDistrict?.id||prior.district;if(!exploration.uniqueLocations.includes(id))exploration.uniqueLocations.push(id);}
 exploration.uniqueDiscoveries=exploration.uniqueLocations.length;
 s.worldSearch.history=[];
 const unique=[
  {id:'market-row-cache',district:'Market Row',items:[['phone-charger',1],['collectible-pin',2]],cash:45,xp:6},
  {id:'rail-yard-toolbox',district:'Rail Yards',items:[['toolkit',1],['scrap-metal',3],['fastener-kit',1]],cash:20,xp:8},
  {id:'uptown-dropped-case',district:'Uptown',items:[['premium-phone',1],['collectible-pin',1]],cash:110,xp:10},
  {id:'riverfront-fishing-crate',district:'Riverfront',items:[['repair-kit',1],['snack-pack',2],['medical-supplies',1]],cash:35,xp:7},
  {id:'cut-hidden-stash',district:'The Cut',items:[['work-gloves',1],['scrap-metal',4],['heavy-fabric',1],['foam-padding',1]],cash:25,xp:9},
  {id:'bottom-community-donation',district:'The Bottom',items:[['first-aid',1],['snack-pack',2],['heavy-fabric',1],['medical-supplies',1]],cash:15,xp:5}
 ].filter(x=>x.district===district.name);
 const found=exploration.uniqueLocations.includes(district.id||district.name);
 let reward,isUniqueDiscovery=false;
 if(method==='unique'&&unique.length&&!found){
  reward=unique[0];isUniqueDiscovery=true;
  exploration.uniqueLocations.push(district.id||district.name);
  exploration.uniqueLocations=[...new Set(exploration.uniqueLocations)];
  exploration.uniqueDiscoveries=exploration.uniqueLocations.length;
 }else{
  const lootableIds=new Set([...ITEMS,...TRADE_GOODS].map(item=>item.id));
  const labNeeds=(s.labContracts?.active||[]).flatMap(contract=>Object.entries(contract.outputs||{}).flatMap(([id,qty])=>{const owned=s.inventory.items.find(row=>row.id===id)?.qty||0;return lootableIds.has(id)&&owned<qty?[{id,remaining:qty-owned}]:[]}));
  const offeredMissionNeeds=(s.missions?.offers||[]).flatMap(mission=>(mission.requiredItems||[]).flatMap(requirement=>{const id=requirement.id,quantity=Math.max(0,Number(requirement.quantity)||0),owned=s.inventory.items.find(row=>row.id===id)?.qty||0;return lootableIds.has(id)&&owned<quantity?[{id,remaining:quantity-owned}]:[]}));
  const missionNeeds=[...new Map([...labNeeds,...offeredMissionNeeds].map(row=>[row.id,row])).values()];
  const pool=TRADE_GOODS.filter(x=>s.player.progression.level>=x.unlock);
  const materialPool=['scrap-metal','heavy-fabric','fastener-kit','foam-padding','medical-supplies','repair-parts'].map(id=>ITEMS.find(x=>x.id===id)).filter(Boolean);
  const fallbackPool=pool.length?pool:materialPool;
  const needed=missionNeeds.length&&random()<.65?missionNeeds[Math.floor(random()*missionNeeds.length)]:null;
  const item=needed?[...ITEMS,...TRADE_GOODS].find(x=>x.id===needed.id):(random()<.48&&materialPool.length?materialPool[Math.floor(random()*materialPool.length)]:fallbackPool[Math.floor(random()*fallbackPool.length)]);
  if(!item)throw new Error('No eligible city loot is available for this search.');
  reward={id:`random-${Date.now()}`,items:[[item.id,needed?Math.min(needed.remaining,1+Math.floor(random()*2)):1+Math.floor(random()*2)]],cash:Math.floor(10+random()*65),xp:3};
 }
 const foundAt=mapLocation?`${mapLocation.mapName} · ${mapLocation.label}`:district.name;
 for(const [id,qty] of reward.items){const row=s.inventory.items.find(x=>x.id===id);if(row){row.qty+=qty;if(mapLocation)row.lastFoundAt=foundAt;}else s.inventory.items.push({id,qty,foundAt,lastFoundAt:mapLocation?foundAt:undefined});}
 if(reward.cash)earn(s,reward.cash,mapLocation?`Map area search: ${foundAt}`:`City search: ${district.name}`);
 awardXp(s,reward.xp);
 if(mapLocation){
  exploration.mapSearches=Array.isArray(exploration.mapSearches)?exploration.mapSearches:[];
  exploration.mapSearches.push({...mapLocation,districtId:district.id||district.name,searchedAt:Date.now()});
  if(exploration.mapSearches.length>100)exploration.mapSearches=exploration.mapSearches.slice(-100);
 }
 const where=mapLocation?`Map area search at ${foundAt}`:`${isUniqueDiscovery?'Unique location discovery':'City search'} in ${district.name}`;
 return `${where}: ${reward.items.map(([id,n])=>`${id} ×${n}`).join(', ')}${reward.cash?`, ${reward.cash}`:''}, +${reward.xp} XP.`;
}
export function acceptLabOutputMission(s,id){ensure(s);const missions=[{id:'catalyst-contract',name:'Catalyst supply contract',outputs:{'lab-catalyst':3},cash:650,xp:35,rep:2},{id:'sealed-case-order',name:'Sealed case procurement',outputs:{'sealed-cases':5},cash:500,xp:28,rep:1},{id:'blue-tabs-wholesale',name:'Wholesale production delivery',outputs:{'blue-tabs':20},cash:1800,xp:80,rep:5},{id:'night-dust-special',name:'Specialist batch delivery',outputs:{'night-dust':12},cash:2600,xp:115,rep:7},{id:'red-crystal-premium',name:'Premium research materials delivery',outputs:{'red-crystal':6},cash:4200,xp:180,rep:10}];const m=missions.find(x=>x.id===id);if(!m)throw new Error('Lab contract not found.');s.labContracts??={active:[],completed:[]};if(s.labContracts.completed.includes(id)||s.labContracts.active.some(x=>x.id===id))throw new Error('This lab contract is already accepted or completed.');s.labContracts.active.push({...m,acceptedAt:Date.now()});return `${m.name} accepted. Deliver the required lab outputs to complete it.`;}
export function completeLabOutputMission(s,id){ensure(s);const active=s.labContracts?.active||[],m=active.find(x=>x.id===id);if(!m)throw new Error('Accept this lab contract first.');for(const [item,qty] of Object.entries(m.outputs)){if((s.inventory.items.find(x=>x.id===item)?.qty||0)<qty)throw new Error(`Requires ${qty} × ${item}.`);}for(const [item,qty] of Object.entries(m.outputs)){const row=s.inventory.items.find(x=>x.id===item);row.qty-=qty;}s.inventory.items=s.inventory.items.filter(x=>x.qty>0);earn(s,m.cash,`Lab contract: ${m.name}`);awardXp(s,m.xp);s.player.progression.streetRep=(s.player.progression.streetRep||0)+m.rep;s.labContracts.active=active.filter(x=>x.id!==id);s.labContracts.completed.push(id);return `${m.name} delivered. +$${m.cash}, +${m.xp} XP and +${m.rep} street reputation.`;}
export function grantActionSkill(s,action){const map={study:{intelligence:1},research:{intelligence:2},repair:{manualLabor:1,technical:1},construction:{manualLabor:2,endurance:1},workout:{endurance:1},delivery:{endurance:1},drive:{endurance:1},craft:{manualLabor:1,technical:1},business:{intelligence:1,business:1}};const gains=map[action];if(!gains)throw new Error('Unknown skill action.');for(const [key,n] of Object.entries(gains))s.player.progression[key]=(s.player.progression[key]||1)+n;return Object.entries(gains).map(([k,n])=>`+${n} ${k}`).join(', ');}
