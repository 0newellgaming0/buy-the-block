import {MISSION_TEMPLATES,EVENT_HOOKS,ITEMS_FOR_REQUESTS,NAMES,REQUESTER_TITLES,LOCATIONS,TASKS,ACTION_DURATIONS,SUPPLIES,REWARD_CATALOG,RISK_CATALOG,WEATHER_EVENTS,TIME_SLOTS,COMPLICATIONS} from '../content/catalogs/mission-pack.js';
import {ITEMS,VEHICLES} from '../content/catalogs/rpg.js';
import {TRADE_GOODS} from '../content/catalogs/underground-market.js';
import {ROAD_VEHICLE_ASSETS} from '../content/catalogs/uploaded-assets.js';
import {vehicleCargoCapacity} from './vehicles.js';
import {earn} from './economy.js';
import {awardXp,addReputation,addHeat} from './progression.js';
import {recordMilestoneProgress,ensureMilestones} from './milestones.js';
import {activeHomeBuffs} from './property.js';
import {clamp} from '../core/constants.js';
import {crewPerks,organizationPerks} from './social.js';
import {equipmentBonuses} from './inventory.js';
import {scaleBuff} from './difficulty.js';
import {preferredMissionCategories,characterMultiplier,characterReduction} from './character-bonuses.js';
import {RIVAL_GANGS,ensureGangCampaign} from './gang-warfare.js';
import {recordGangMission,adjustGangRelationship} from './relationships.js';
import {GANG_EVENT_DEFINITIONS} from '../content/catalogs/gang-progression.js';
import {recordGangEvent} from './gang-warfare.js';
import {selectMissionOffer} from './gameplay-intelligence.js';
const pick=(a,r)=>a[Math.floor(r()*a.length)];
const TYPE_SENTENCES={
 delivery:(m,q)=>`${m.requester}, the ${m.requesterTitle}, placed a delivery request for ${q} to be taken to ${m.location}.`,
 quick_gig:(m,q)=>`${m.requester}, the ${m.requesterTitle}, has a quick gig: ${m.task.toLowerCase()} ${q} at ${m.location}.`,
 repeat_customer:(m,q)=>`${m.requester}, the ${m.requesterTitle}, is a returning customer requesting ${q} at ${m.location}.`,
 small_sale:(m,q)=>`${m.requester}, the ${m.requesterTitle}, wants to purchase ${q} during a neighborhood sale at ${m.location}.`,
 bulk_order:(m,q)=>`${m.requester}, the ${m.requesterTitle}, placed a bulk order for ${q} to be handled at ${m.location}.`,
 event_opportunity:(m,q)=>`${m.requester}, the ${m.requesterTitle}, needs ${q} prepared for an upcoming event at ${m.location}.`,
 referral:(m,q)=>`${m.requester}, the ${m.requesterTitle}, referred a new opportunity: ${m.task.toLowerCase()} ${q} at ${m.location}.`,
 restock_request:(m,q)=>`${m.requester}, the ${m.requesterTitle}, needs ${q} restocked at ${m.location}.`,
 creative_booking:(m,q)=>`${m.requester}, the ${m.requesterTitle}, booked a creative job involving ${q} at ${m.location}.`,
 service_booking:(m,q)=>`${m.requester}, the ${m.requesterTitle}, booked a service appointment for ${q} at ${m.location}.`,
 community_contract:(m,q)=>`${m.requester}, the ${m.requesterTitle}, posted a community contract to ${m.task.toLowerCase()} ${q} at ${m.location}.`,
 sourcing_run:(m,q)=>`${m.requester}, the ${m.requesterTitle}, needs ${q} sourced and secured from ${m.location}.`,
 logistics_run:(m,q)=>`${m.requester}, the ${m.requesterTitle}, arranged a logistics run to move ${q} through ${m.location}.`,
 property_check:(m,q)=>`${m.requester}, the ${m.requesterTitle}, hired you to inspect ${q} at ${m.location} and report any issues.`,
 neighborhood_support:(m,q)=>`${m.requester}, the ${m.requesterTitle}, organized a neighborhood support assignment for ${q} at ${m.location}.`,
 cleanup:(m,q)=>`${m.requester}, the ${m.requesterTitle}, needs ${q} cleared and the area restored at ${m.location}.`,
 setup_breakdown:(m,q)=>`${m.requester}, the ${m.requesterTitle}, booked you to set up or break down ${q} at ${m.location}.`,
 customer_recovery:(m,q)=>`${m.requester}, the ${m.requesterTitle}, needs help resolving a customer issue involving ${q} at ${m.location}.`,
 security_watch:(m,q)=>`${m.requester}, the ${m.requesterTitle}, requested a watch assignment covering ${q} at ${m.location}.`
};
const EXTRA_CATEGORIES=['sourcing_run','logistics_run','property_check','neighborhood_support','cleanup','setup_breakdown','customer_recovery','security_watch'];
const CATEGORY_TASKS={
 delivery:['Confirm the delivery details and package count','Prepare and check the requested items','Travel to the confirmed handoff point','Complete the handoff and record delivery confirmation'],
 quick_gig:['Review the customer request and agree on the scope','Gather the tools and supplies needed for the job','Complete the requested service to the agreed standard','Confirm customer approval and record the payment'],
 repeat_customer:['Review the returning customer’s previous preferences','Confirm the repeat order and any updated details','Complete the requested work and quality check','Confirm satisfaction and record the repeat booking'],
 small_sale:['Check the available sale items and condition','Prepare the display and confirm listed prices','Complete the customer sale and issue a receipt','Update the stock count and cash record'],
 bulk_order:['Confirm the bulk quantity and fulfillment terms','Check stock and prepare the order in batches','Complete the order preparation and final count','Arrange the handoff and confirm receipt'],
 event_opportunity:['Confirm event requirements and approved access','Gather and arrange the required event supplies','Complete the assigned event service or setup','Get organizer sign-off and close the work record'],
 referral:['Contact the referred requester with permission','Confirm the requested service and agreed price','Complete the referred customer’s assignment','Record the referral outcome and follow-up'],
 restock_request:['Review the restock list and current inventory','Source and collect the approved stock','Replenish the assigned shelves or storage area','Verify counts and confirm the restock'],
 creative_booking:['Confirm the creative brief and deliverable format','Prepare the required materials and working files','Complete the booked creative work','Review the result with the customer and hand over files'],
 service_booking:['Confirm the appointment and service requirements','Prepare the work area and required supplies','Complete the booked service and quality check','Confirm customer approval and close the appointment'],
 community_contract:['Confirm the community request and organizer contact','Coordinate the required supplies and volunteer roles','Complete the agreed neighborhood work','Report the result to the organizer and record sign-off'],
 sourcing_run:['Confirm the requested items and acceptable alternatives','Compare available suppliers and prices','Secure the approved items and verify quantities','Deliver the sourced items and record the handoff'],
 logistics_run:['Confirm the pickup, destination and delivery window','Collect and check the assigned items','Move the order using the approved route','Complete the handoff and record delivery confirmation'],
 property_check:['Confirm access permission and the inspection scope','Inspect the assigned property areas','Document visible conditions and maintenance concerns','Submit the condition report to the authorized contact'],
 neighborhood_support:['Check in with the community organizer','Confirm the support task and available resources','Complete the agreed neighborhood assistance','Report completion and confirm the community handoff'],
 cleanup:['Confirm the cleanup area and disposal requirements','Gather the appropriate cleanup supplies','Clear the assigned area and sort materials','Complete a final walkthrough and confirm the site is ready'],
 setup_breakdown:['Confirm the event plan and equipment list','Collect and check the required equipment','Complete the setup or breakdown safely','Obtain organizer sign-off and return borrowed equipment'],
 customer_recovery:['Review the customer concern and original agreement','Contact the customer and confirm the issue','Complete the agreed correction or recovery action','Confirm the resolution and record customer feedback'],
 security_watch:['Confirm the authorized location and observation scope','Check the assigned area and report initial conditions','Complete the agreed observation rounds','Submit the status report to the authorized contact']
};
const CATEGORY_ITEMS={
 sourcing_run:'requested supplies',logistics_run:'order crates',property_check:'property checklist',neighborhood_support:'community supply kits',cleanup:'cleanup bags',setup_breakdown:'event equipment',customer_recovery:'replacement items',security_watch:'site check reports'
};
const BULK_ORDER_ITEMS=['fresh produce crates','packaged grocery cases','bakery ingredient cartons','retail supply boxes','classroom supply kits','coffee and pantry stock cases'];
const BULK_ORDER_TASKS=['prepare and pack a wholesale stock order','restock a market vendor’s inventory','assemble a bulk customer order','stage packaged goods for store replenishment','prepare classroom and office supply cartons'];
const BULK_ORDER_LOCATION_IDS=['location-016','location-029','location-033','location-034','location-035','location-049','location-058','location-071','location-072','location-073','location-098','location-099','location-101','location-103','location-104','location-112','location-113'];
const BULK_ORDER_REQUESTER_TITLES=REQUESTER_TITLES.filter(x=>['Owner','Shopkeeper','Vendor','Organizer','Manager','Coordinator','Market'].includes(x.name));
const MISSION_SUPPLY_REQUIREMENTS=Object.freeze({
 delivery:{packaging:1,'asset-item-woodencrate03':1},quick_gig:{'repair-parts':1},repeat_customer:{'food-stock':1},small_sale:{packaging:1},bulk_order:{packaging:2,'asset-item-woodbarrelclosed':1},event_opportunity:{'food-stock':2,'asset-item-woodbox01':1},referral:{'fastener-kit':1},restock_request:{packaging:2,'asset-item-woodbarrelclosed':1},creative_booking:{'heavy-fabric':1},service_booking:{'repair-parts':1},community_contract:{'fastener-kit':1,'asset-item-woodbox01':1},sourcing_run:{'scrap-metal':1,'asset-item-bucketplasticblue':1},logistics_run:{packaging:2,'asset-item-cagecontainer':1,'asset-item-woodencrate04':1},property_check:{'repair-parts':1,'asset-item-bucketrusty':1},neighborhood_support:{'food-stock':1,'asset-item-woodbox01':1},cleanup:{packaging:2,'asset-item-bucketplasticblack':1},setup_breakdown:{'fastener-kit':1,'asset-item-woodencrate03':1},customer_recovery:{'repair-parts':1},security_watch:{'repair-parts':1}
});
export const MISSION_LAB_PRODUCT_REQUIREMENTS=Object.freeze({delivery:{'street-supply':1},quick_gig:{'blue-tabs':1},repeat_customer:{'street-supply':2},small_sale:{'blue-tabs':1},bulk_order:{'sealed-cases':2,'night-dust':1},event_opportunity:{'pine-kush':1},referral:{'night-dust':1},restock_request:{'street-supply':2},creative_booking:{'river-haze':1},service_booking:{'blue-tabs':2},community_contract:{'pine-kush':1},sourcing_run:{'night-dust':2},logistics_run:{'red-crystal':1},property_check:{'street-supply':1},neighborhood_support:{'pine-kush':2},cleanup:{'blue-tabs':1},setup_breakdown:{'night-dust':1},customer_recovery:{'river-haze':1},security_watch:{'red-crystal':1}});
const missionSupplyRows=m=>(m.requiredItems||[]).map(x=>({id:x.id,quantity:x.quantity}));
const missionSupplyName=id=>ITEMS.find(x=>x.id===id)?.name||TRADE_GOODS.find(x=>x.id===id)?.name||id;
const missionEquipmentRows=m=>m.requiredEquipment||[];
function assertMissionEquipment(s,m){
 const ownedRows=s.vehicles?.owned||[];
 for(const requirement of missionEquipmentRows(m)){if(requirement==='dump-truck'){const owned=ownedRows.some(row=>{const def=VEHICLES.find(x=>x.id===row.id)||row,asset=ROAD_VEHICLE_ASSETS.find(x=>x.id===def.assetId);return /dumpTruck/i.test(asset?.file||'');});if(!owned)throw new Error('This logistics mission requires an owned dump truck for heavy-material loading and delivery.');}}
 const requirement=m.requiredVehicle;
 if(requirement){
  const eligible=ownedRows.find(row=>{const def=VEHICLES.find(x=>x.id===row.id)||VEHICLES.find(x=>x.assetId&&x.assetId===row.assetId)||row,asset=ROAD_VEHICLE_ASSETS.find(x=>x.id===def.assetId),file=asset?.file||'';return requirement.class==='cargo-van'?/cargoVan/i.test(file):requirement.class==='dump-truck'?/dumpTruck/i.test(file):requirement.class==='heavy-truck'?/truck|kenworth|pete|peterbilt|fh16|3500|4500|5500|f250|f350|denali/i.test(file):false;});
  if(!eligible)throw new Error(`This mission requires an owned ${requirement.class.replaceAll('-',' ')}. Purchase the required road vehicle from the Marketplace.`);
  if(requirement.trailer&&!(s.vehicles?.trailers||[]).some(x=>x.id==='steel-drop-deck-trailer'))throw new Error('This high-volume delivery requires an owned Steel Drop-Deck Utility Trailer. Purchase it from Marketplace → Vehicles → Trailers.');
  if(vehicleCargoCapacity(s,eligible)<requirement.capacity)throw new Error(`Your ${requirement.class.replaceAll('-',' ')} needs at least ${requirement.capacity} cargo capacity for this order. Add a trailer or acquire a higher-capacity vehicle.`);
 }
}
function assertMissionSupplies(s,m){
 const missing=missionSupplyRows(m).filter(req=>(Number(s.inventory?.items?.find(row=>row.id===req.id)?.qty)||0)<req.quantity);
 if(missing.length){const detail=missing.map(req=>{return `${req.quantity} × ${missionSupplyName(req.id)}`;}).join(', ');throw new Error(`Mission supplies missing: ${detail}. Purchase or craft the required items before accepting or completing this mission.`);}
}
function consumeMissionSupplies(s,m){
 assertMissionSupplies(s,m);
 for(const req of missionSupplyRows(m)){const row=s.inventory.items.find(x=>x.id===req.id);row.qty-=req.quantity;}
 s.inventory.items=s.inventory.items.filter(x=>Number(x.qty)>0);
}
const MASTERY_PERKS={
 delivery:{cash:12,xp:10,label:'Trusted Courier'},quick_gig:{cash:10,xp:12,label:'Neighborhood Fixer'},repeat_customer:{cash:15,xp:10,label:'Customer Favorite'},small_sale:{cash:12,xp:8,label:'Street Seller'},bulk_order:{cash:15,xp:10,label:'Bulk Account'},event_opportunity:{cash:12,xp:12,label:'Event Regular'},referral:{cash:10,xp:15,label:'Connected Operator'},restock_request:{cash:15,xp:8,label:'Reliable Supplier'},creative_booking:{cash:10,xp:15,label:'Creative Professional'},service_booking:{cash:12,xp:12,label:'Trusted Specialist'},community_contract:{cash:10,xp:15,label:'Community Pillar'},sourcing_run:{cash:15,xp:10,label:'Procurement Ace'},logistics_run:{cash:15,xp:10,label:'Logistics Expert'},property_check:{cash:10,xp:15,label:'Property Steward'},neighborhood_support:{cash:10,xp:15,label:'Block Champion'},cleanup:{cash:12,xp:12,label:'Restoration Pro'},setup_breakdown:{cash:12,xp:12,label:'Event Technician'},customer_recovery:{cash:15,xp:10,label:'Problem Solver'},security_watch:{cash:12,xp:12,label:'Trusted Watch'}
};
export function missionSentence(m){
 const quantity=Math.max(1,Number(m.quantity)||1);
 const bulkItem=quantity===1?m.item.replace(/boxes$/,'box').replace(/s$/,''):m.item;
 const itemCount=m.context==='bulk_order'?`${quantity} ${bulkItem}`:`${quantity} ${m.item}${quantity>1?'(s)':''}`;
 const type=m.context||'quick_gig';
 const base=(TYPE_SENTENCES[type]||TYPE_SENTENCES.quick_gig)(m,itemCount),supplies=missionSupplyRows(m);const equipment=missionEquipmentRows(m);const vehicle=m.requiredVehicle?` Required road vehicle: ${m.requiredVehicle.class.replaceAll('-',' ')} with ${m.requiredVehicle.capacity} cargo capacity${m.requiredVehicle.trailer?' plus a Steel Drop-Deck Utility Trailer':''}.`:'';return (supplies.length?base+` Required supplies: ${supplies.map(req=>`${req.quantity} × ${missionSupplyName(req.id)}`).join(', ')}.`:base)+(equipment.length?` Required work equipment: ${equipment.map(x=>x.replaceAll('-',' ')).join(', ')}.`:'')+vehicle;
}
export const MISSION_CATEGORIES=Object.keys(TYPE_SENTENCES);
export function masteryPerk(context){return MASTERY_PERKS[context]||{cash:10,xp:10,label:'Master Operator'}};
export const MASTERY_THRESHOLDS=Object.freeze([0,1,3,6,9,15]);
export function masteryLevelForCompletions(completed=0){const count=Math.max(0,Math.floor(Number(completed)||0));let level=0;for(let i=1;i<MASTERY_THRESHOLDS.length;i++){if(count>=MASTERY_THRESHOLDS[i])level=i;else break;}return level;}
export function nextMasteryThreshold(level=0){return MASTERY_THRESHOLDS[Math.min(5,Math.max(0,Math.floor(Number(level)||0))+1)]??15;}
export function missionStages(context,difficulty=1){
 const tasks=CATEGORY_TASKS[context]||['Review the assignment details','Prepare the required materials','Complete the main objective','Confirm the result with the requester'];
 const count=Math.max(2,Math.min(4,2+Math.floor((Math.max(1,Number(difficulty)||1)-1)/2)));
 return tasks.slice(0,count).map((description,index)=>({id:`stage-${index+1}`,description,status:'pending',completedAt:null}));
}
const weighted=(a,r)=>{const total=a.reduce((n,x)=>n+Math.max(0,Number(x.weight)||1),0);let roll=r()*total;for(const x of a){roll-=Math.max(0,Number(x.weight)||1);if(roll<=0)return x}return a[a.length-1]};
function careerWorld(s){
 const w=s.careerWorld||(s.careerWorld={usedMissionKeys:[],usedLocations:[],usedPeople:[],people:{},generatedLocations:[],nextPersonId:1,nextLocationId:1});
 w.usedMissionKeys||=[];w.usedLocations||=[];w.usedPeople||=[];w.people||={};w.generatedLocations||=[];w.nextPersonId=Math.max(1,Number(w.nextPersonId)||1);w.nextLocationId=Math.max(1,Number(w.nextLocationId)||1);return w;
}
function uniqueMissionLocation(s,random,nearby=false,preferredIds=null){
 const w=careerWorld(s),used=new Set(w.usedLocations),preferred=Array.isArray(preferredIds)&&preferredIds.length?LOCATIONS.filter(x=>preferredIds.includes(x.id)):LOCATIONS;
 const local=preferred.filter(x=>x.district===s.player.district&&!used.has(x.id));
 const available=nearby&&local.length?local:preferred.filter(x=>!used.has(x.id));
 let location;
 if(available.length)location=pick(available,random);
 else{
  const localPool=preferred.filter(x=>x.district===s.player.district),base=pick(localPool.length?localPool:preferred,random),serial=w.nextLocationId++;
  location={id:`career-location-${serial}`,name:`${base.name} · ${base.district} ${serial}`,type:base.type,district:base.district,access:base.access,generated:true};
 }
 w.usedLocations.push(location.id);return location;
}
function uniqueMissionPerson(s,random){
 const w=careerWorld(s),used=new Set(w.usedPeople),available=NAMES.filter(x=>!used.has(x.id));let person=available.length?pick(available,random):null;
 if(!person){const serial=w.nextPersonId++,base=pick(NAMES,random);person={id:`career-person-${serial}`,first_name:base.first_name,last_name:base.last_name,display_name:`${base.first_name} ${base.last_name} · ${serial}`,generated:true};}
 else person={...person};
 w.usedPeople.push(person.id);w.people[person.id]={...person,createdAt:Date.now(),missionIds:[]};return w.people[person.id];
}
function weightedTemplate(templates,random){return weighted(templates.length?templates:MISSION_TEMPLATES.filter(x=>x.weight>0),random)}
export function generateMission(s,{random=Math.random,context=null,difficulty=null,chain=null,now=Date.now()}={}){
 const p=s.player.progression,w=careerWorld(s),preferred=preferredMissionCategories(s);
 const categoryPool=context?[context]:preferred.length?preferred:MISSION_CATEGORIES;
 const categoryWeights=categoryPool.map((id,index)=>({id,weight:preferred.includes(id)?4:1+index%2}));
 const selectedContext=context||weighted(categoryWeights,random).id;
 const matchingTemplates=MISSION_TEMPLATES.filter(x=>x.weight>0&&x.context_tag===selectedContext);
 const template=weightedTemplate(matchingTemplates,random);
 const cooldowns=s.missions.hookCooldowns||(s.missions.hookCooldowns={});
 const allHooks=EVENT_HOOKS.filter(x=>x.category==='hustle_opportunity'&&x.employment_required!==true);
 let eligibleHooks=allHooks.filter(x=>(Number(cooldowns[x.id])||0)<=now);
 if(!eligibleHooks.length)eligibleHooks=allHooks;
 const hook=weighted(eligibleHooks,random);
 const location=uniqueMissionLocation(s,random,hook.requires_player_nearby===true,selectedContext==='bulk_order'?BULK_ORDER_LOCATION_IDS:null),person=uniqueMissionPerson(s,random);
 const item=selectedContext==='bulk_order'?{name:pick(BULK_ORDER_ITEMS,random)}:pick(ITEMS_FOR_REQUESTS,random),task=selectedContext==='bulk_order'?{name:pick(BULK_ORDER_TASKS,random)}:pick(TASKS,random),title=pick(selectedContext==='bulk_order'&&BULK_ORDER_REQUESTER_TITLES.length?BULK_ORDER_REQUESTER_TITLES:REQUESTER_TITLES,random);
 const duration=pick(ACTION_DURATIONS,random);
 const riskReduction=characterReduction(s,'missionRisk');
 const riskPool=RISK_CATALOG.filter(x=>x.severity==='low'||(p.level>=3&&x.severity==='moderate')||(p.level>=6&&x.severity==='high')).map(x=>({...x,weight:(x.severity==='low'?3:x.severity==='moderate'?2:1)*(x.severity==='low'?1+riskReduction*2:1-riskReduction)}));
 const risk=weighted(riskPool,random);
 const cashRewards=REWARD_CATALOG.filter(x=>x.type==='cash');
 const secondaryRewards=REWARD_CATALOG.filter(x=>x.type!=='cash');
 const cashReward=weighted(cashRewards,random),secondaryReward=weighted(secondaryRewards,random);
 const weather=weighted(WEATHER_EVENTS,random),supply=pick(SUPPLIES,random),time=pick(TIME_SLOTS,random);
 const complication=weighted(COMPLICATIONS.map(x=>({...x,weight:x.severity==='low'?3:x.severity==='moderate'?2:1})),random);
 const record=s.missions.mastery?.[selectedContext]||{level:0,completed:0};
 const masteryLevel=Number(record.level)||0;
 const repeatDifficulty=Math.max(1,Number(difficulty)||Math.min(10,1+Math.floor((record.completed||0)/2)));
 const min=Math.max(1,Number(template.min_quantity)||1),max=Math.max(min,Number(template.max_quantity)||min);
 const baseQuantity=Math.max(min,Math.min(max,Math.floor(min+random()*(max-min+1))));
 const volumeContext=['delivery','bulk_order','restock_request','logistics_run'].includes(selectedContext),levelTier=volumeContext?Math.floor(Math.max(0,(Number(p.level)||1)-1)/10):0;
 const quantity=Math.max(1,Math.ceil(baseQuantity*(1+levelTier*.35)+levelTier));
 const base=40+Math.floor(random()*65)+p.level*5;
 const difficultyMultiplier=1+(repeatDifficulty-1)*.14;
 const chainMultiplier=chain?.step?1+(chain.step-1)*.18:1;
 const weatherModifier=weather.effect==='demand_increase'?1.1:weather.effect==='demand_decrease'?.9:1;
 const hookCooldown=Math.max(0,Number(hook.cooldown_minutes)||0);
 cooldowns[hook.id]=now+Math.max(hookCooldown*60000,hook.can_repeat?0:24*60*60*1000);
 const categoryItem=EXTRA_CATEGORIES.includes(selectedContext)?CATEGORY_ITEMS[selectedContext]:item.name;
 const categoryTask=EXTRA_CATEGORIES.includes(selectedContext)?pick(CATEGORY_TASKS[selectedContext],random):task.name;
 const missionKey=[template.id,selectedContext,masteryLevel,categoryItem,categoryTask,location.id,person.id].join('|');
 if(w.usedMissionKeys.includes(missionKey))throw new Error('A duplicate mission was blocked by the career content registry. Refresh the board for a new lead.');
 w.usedMissionKeys.push(missionKey);
 const mission={id:`mission-${Date.now()}-${person.id}-${Math.floor(random()*1e9).toString(36)}`,templateId:template.id,hookId:hook.id,hookTrigger:hook.trigger,context:selectedContext,archetype:s.player.characterClass||'hustler',masteryLevel,requesterId:person.id,requester:person.display_name,requesterTitle:title.name,item:categoryItem,quantity,task:categoryTask,location:location.name,locationId:location.id,district:location.district,duration:duration.label,durationMinutes:Math.max(1,Math.min(5,Number(duration.duration_minutes)||1)),time:time.clock,risk:risk.severity,riskType:risk.type,riskDescription:risk.description,mitigation:risk.mitigations,reward:Math.max(25,Math.round(base*(cashReward.amount||1)*difficultyMultiplier*chainMultiplier*weatherModifier*characterMultiplier(s,'missionReward'))),xp:Math.round((12+Math.floor(p.level*2))*difficultyMultiplier*characterMultiplier(s,'missionXp')),rep:2+(p.level>=3?1:0)+(repeatDifficulty>=5?1:0),heat:risk.severity==='high'?8:risk.severity==='moderate'?4:1,weather:weather.condition,weatherEffect:weather.effect,weatherModifier,supply:supply.name,complicationId:complication.id,complication:complication.scenario,complicationMitigation:complication.mitigation,complicationSeverity:complication.severity,secondaryReward:{id:secondaryReward.id,type:secondaryReward.type,amount:secondaryReward.amount,condition:secondaryReward.condition},requiredItems:[...Object.entries(MISSION_SUPPLY_REQUIREMENTS[selectedContext]||{'packaging':1}),...Object.entries(MISSION_LAB_PRODUCT_REQUIREMENTS[selectedContext]||{'street-supply':1})].map(([id,quantity])=>({id,quantity})),requiredEquipment:selectedContext==='logistics_run'?['dump-truck']:[],requiredVehicle:(()=>{const load=quantity*(selectedContext==='logistics_run'?24:24);if(selectedContext==='logistics_run')return {class:'dump-truck',capacity:load,trailer:load>180};if(selectedContext==='bulk_order'&&quantity>=8)return {class:'heavy-truck',capacity:load,trailer:load>220};if((selectedContext==='delivery'||selectedContext==='restock_request')&&quantity>=7){const cargoLoad=quantity*20;return {class:'cargo-van',capacity:cargoLoad,trailer:cargoLoad>160};}return null;})(),status:'offered',createdAt:Date.now(),acceptedAt:null,difficulty:repeatDifficulty,difficultyLabel:repeatDifficulty>=8?'Elite':repeatDifficulty>=5?'Hard':repeatDifficulty>=3?'Moderate':'Standard',stages:missionStages(selectedContext,repeatDifficulty),stageIndex:0,chain:chain?{...chain}:null};
 // A portion of the living mission board carries faction consequences. These are content records, not hard-coded UI branches.
 let available=null;
 const gangRoll=random();
 if(gangRoll<0.28){
  const campaign=ensureGangCampaign(s);available=(campaign.gangOrder||RIVAL_GANGS.map(x=>x.id)).map(id=>RIVAL_GANGS.find(g=>g.id===id)).filter(Boolean);
  const sponsor=pick(available,random);const rivals=available.filter(g=>g.id!==sponsor.id);const opposing=rivals.length?pick(rivals,random):null;
  mission.gangImpact={kind:'gang-contract',gangId:sponsor.id,gangName:sponsor.name,opposingGangId:opposing?.id||null,opposingGangName:opposing?.name||null,onComplete:2,onFailure:-2,description:opposing?`Faction contract for ${sponsor.name}; completion improves their standing and undermines ${opposing.name}.`:`Faction contract for ${sponsor.name}.`,status:'pending'};
 }
 if(random()<0.15){if(!available){const campaign=ensureGangCampaign(s);available=(campaign.gangOrder||RIVAL_GANGS.map(x=>x.id)).map(id=>RIVAL_GANGS.find(g=>g.id===id)).filter(Boolean);}const faction=pick(available,random),event=pick(GANG_EVENT_DEFINITIONS,random);mission.gangEvent={eventId:event.id,gangId:faction.id,gangName:faction.name,polarity:event.polarity,description:event.description,points:event.points,status:'pending'};}
 mission.summary=missionSentence(mission);person.missionIds.push(mission.id);return mission;
}
export function refreshMission(s,options){if(s.missions.active)throw new Error('Finish or abandon your active mission before taking another.');const m=generateMission(s,options);s.missions.offers.unshift(m);s.missions.offers=s.missions.offers.slice(0,5);return `New lead: ${m.requester} needs help with ${m.item}.`}
export function acceptMission(s,id){if(s.missions.active)throw new Error('You already have an active mission.');const m=s.missions.offers.find(x=>x.id===id);if(!m)throw new Error('That mission offer has expired. Refresh the board.');assertMissionEquipment(s,m);consumeMissionSupplies(s,m);m.status='active';m.acceptedAt=Date.now();s.missions.active=m;s.missions.offers=s.missions.offers.filter(x=>x.id!==id);s.events.unshift({at:Date.now(),text:`Mission accepted: ${m.item} for ${m.requester}.`});return `Mission accepted: ${m.task}.`}
export function advanceMissionStage(s,{now=Date.now()}={}){
 const m=s.missions.active;if(!m)throw new Error('You do not have an active mission.');
 if(!Array.isArray(m.stages)||!m.stages.length)throw new Error('This assignment has no staged objectives.');
 const stage=m.stages[m.stageIndex||0];if(!stage)throw new Error('All mission objectives are already complete.');
 if(stage.status==='in_progress')throw new Error('This objective is already underway.');
 if(stage.status==='completed')throw new Error('This objective is already complete.');
 if(s.player.stamina<3)throw new Error('You need at least 3 stamina to start this objective.');
 const seconds=Math.max(10,Math.round((Math.max(1,Number(m.durationMinutes)||3)*60)/m.stages.length));
 s.player.stamina=Math.max(0,s.player.stamina-3);stage.status='in_progress';stage.startedAt=now;stage.durationSeconds=seconds;stage.completesAt=now+seconds*1000;
 s.events.unshift({at:Date.now(),text:`Mission objective started: ${stage.description}.`});
 return `Objective started: ${stage.description}. Allow ${seconds} seconds for the work to finish.`;
}
export function completeMissionStage(s,{now=Date.now()}={}){
 const m=s.missions.active;if(!m)throw new Error('You do not have an active mission.');
 const stage=m.stages?.[m.stageIndex||0];if(!stage)throw new Error('All mission objectives are already complete.');
 if(stage.status!=='in_progress'||!Number.isFinite(stage.completesAt))throw new Error('Start this objective before completing it.');
 const remaining=stage.completesAt-now;if(remaining>0)throw new Error(`This objective is still underway. ${Math.ceil(remaining/1000)} seconds remaining.`);
 stage.status='completed';stage.completedAt=now;stage.completedAt=Date.now();m.stageIndex=(m.stageIndex||0)+1;
 s.events.unshift({at:Date.now(),text:`Mission objective completed: ${stage.description}.`});
 return m.stageIndex>=m.stages.length?'All objectives complete. Return to the mission board to claim the reward.':`Objective ${m.stageIndex}/${m.stages.length} complete: ${stage.description}.`;
}
function resolveSecondaryReward(s,m){
 const r=m.secondaryReward;if(!r||m.secondaryRewardResolved)return null;
 const amount=Math.max(1,Math.min(10,Number(r.amount)||1));
 const records=s.missions.rewardRecords||(s.missions.rewardRecords={businessLeads:[],relationships:[],discounts:[],items:[]});
 let message='';
 if(r.type==='customer_reputation'){addReputation(s,amount);message=`+${amount} customer reputation`;}
 else if(r.type==='community_reputation'){s.community.reputation=clamp((s.community.reputation||0)+amount);message=`+${amount} community reputation`;}
 else if(r.type==='relationship_affinity'){
  const known=s.social.contacts.find(x=>x.name===m.requester||x.id===m.requester);
  if(known){known.affinity=clamp((known.affinity||0)+amount);known.trust=clamp((known.trust||0)+Math.max(1,Math.floor(amount/2)));}
  const prior=records.relationships.find(x=>x.requester===m.requester);
  if(prior)prior.affinity=clamp((prior.affinity||0)+amount);else records.relationships.push({requester:m.requester,affinity:amount,at:Date.now()});
  message=`+${amount} relationship affinity with ${m.requester}`;
 }else if(r.type==='business_lead'){
  records.businessLeads.unshift({id:`lead-${m.id}`,requester:m.requester,category:m.context,location:m.location,value:amount,at:Date.now(),status:'new'});
  message='A new business lead was saved';
 }else if(r.type==='item'){
  const item=ITEMS[(Math.abs(String(m.id).split('').reduce((n,c)=>n+c.charCodeAt(0),0))+amount)%ITEMS.length];
  const row=s.inventory.items.find(x=>x.id===item.id);if(row)row.qty+=1;else s.inventory.items.push({id:item.id,qty:1});
  records.items.unshift({itemId:item.id,name:item.name,at:Date.now(),sourceMission:m.id});message=`Item reward: ${item.name}`;
 }else if(r.type==='experience'){
  awardXp(s,amount);message=`+${amount} bonus XP`;
 }else if(r.type==='discount'){
  records.discounts.unshift({id:`voucher-${m.id}`,percent:amount,category:m.context,issuedAt:Date.now(),used:false});
  message=`${amount}% discount voucher saved`;
 }
 m.secondaryRewardResolved=true;m.secondaryRewardMessage=message;
 return message;
}
export function completeMission(s){
 ensureMilestones(s);const m=s.missions.active;if(!m)throw new Error('You do not have an active mission.');
 if(Array.isArray(m.stages)&&m.stages.length&&(m.stageIndex||0)<m.stages.length)throw new Error('Complete every mission objective before claiming the reward.');
 if(s.player.stamina<8)throw new Error('You need at least 8 stamina to complete this mission.');
 assertMissionEquipment(s,m);
 s.player.stamina=Math.max(0,s.player.stamina-8);s.player.hunger=clamp(s.player.hunger-3);
 const mastery=s.missions.mastery||(s.missions.mastery={});const record=mastery[m.context]||(mastery[m.context]={level:0,completed:0});
 const oldLevel=Number(record.level)||0;record.completed=(Number(record.completed)||0)+1;record.level=masteryLevelForCompletions(record.completed);
 const reachedMasteryFive=oldLevel<5&&record.level===5&&record.completed>=15;
 const perk=masteryPerk(m.context);
 const home=activeHomeBuffs(s);const gear=equipmentBonuses(s).mission+scaleBuff(s,equipmentBonuses(s).delivery?3:0);const bonus=scaleBuff(s,s.social.contacts.length?Math.min(10,s.social.contacts.length*2):0);const crew=scaleBuff(s,crewPerks(s).missionBonus||0);const org=scaleBuff(s,organizationPerks(s).includes('referrals')?3:0);
 const masteryBonus=scaleBuff(s,record.level*3+(record.level===5&&record.completed>=15?perk.cash:0));
 const training=s.player.training?.type==='streetwise'&&s.player.training.expiresAt>Date.now();
 const reward=Math.round(m.reward*(1+(gear+bonus+crew+org+masteryBonus+(home.missionReward||0)+(training?scaleBuff(s,10):0))/100));
 const masteryXpBonus=scaleBuff(s,record.level===5&&record.completed>=15?perk.xp:0);const trainingXpBonus=training?scaleBuff(s,10):0;
 const xp=Math.round(m.xp*(1+(masteryXpBonus+trainingXpBonus+(home.missionXp||0))/100));
 earn(s,reward,`Mission: ${m.item}`);awardXp(s,xp);addReputation(s,m.rep);addHeat(s,m.heat);const secondaryMessage=resolveSecondaryReward(s,m);
 if(m.gangImpact?.kind==='gang-contract'&&m.gangImpact.status==='pending'){
  recordGangMission(s,m.gangImpact.gangId,{success:true,delta:2,reason:`completed faction contract: ${m.id}`});
  if(m.gangImpact.opposingGangId)adjustGangRelationship(s,m.gangImpact.opposingGangId,-2,`opposed by contract ${m.id}`);
  m.gangImpact.status='completed';m.gangImpact.resolvedAt=Date.now();
 }
 if(m.gangEvent?.status==='pending'){recordGangEvent(s,m.gangEvent.gangId,m.gangEvent.eventId);m.gangEvent.status='resolved';m.gangEvent.resolvedAt=Date.now();}
 m.status='completed';m.completedAt=Date.now();m.masteryLevel=record.level;m.finalReward=reward;m.finalXp=xp;
 s.missions.completed.unshift(m);s.missions.completed=s.missions.completed.slice(0,75);s.missions.active=null;s.missions.totalCompleted++;recordMilestoneProgress(s,'missionsCompleted',1);
 if(reachedMasteryFive){record.masteredAt=Date.now();record.perkUnlocked=true;s.events.unshift({at:Date.now(),text:`MASTERY UNLOCKED: ${perk.label}. ${m.context.replaceAll('_',' ')} missions now grant +${perk.cash}% cash and +${perk.xp}% XP.`});}
 let chainMessage='';
 if(m.chain&&m.chain.step<m.chain.total){
  const nextStep=m.chain.step+1;const next=generateMission(s,{context:m.context,difficulty:Math.min(10,(m.difficulty||1)+1),chain:{id:m.chain.id,step:nextStep,total:m.chain.total,title:m.chain.title||'Neighborhood Contract'}});
  next.reward=Math.round(next.reward*1.15);next.summary=missionSentence(next);s.missions.offers.unshift(next);s.missions.offers=s.missions.offers.slice(0,5);chainMessage=` Chain continued: ${next.chain.title}, assignment ${nextStep}/${next.chain.total}, is waiting on the board.`;
  if(nextStep===next.chain.total)next.chain.final=true;
 }
 if(!m.chain&&record.completed%4===0){
  const chain={id:`chain-${m.context}-${Date.now()}-${record.completed}`,step:1,total:3,title:`${m.context.replaceAll('_',' ')} contract`};
  const next=generateMission(s,{context:m.context,difficulty:Math.min(10,(m.difficulty||1)+1),chain});s.missions.offers.unshift(next);s.missions.offers=s.missions.offers.slice(0,5);chainMessage=` A three-part ${chain.title} has opened on the mission board.`;
 }
 s.events.unshift({at:Date.now(),text:`Mission completed: ${m.item} for ${m.requester}. +$${reward}, +${xp} XP.`});
 return `Mission complete. You earned $${reward}, ${xp} XP and ${m.rep} reputation. ${m.context.replaceAll('_',' ')} mastery: level ${m.masteryLevel}/5.${reachedMasteryFive?` Mastery reward unlocked: ${perk.label}.`:''}${chainMessage}${secondaryMessage?` ${secondaryMessage}.`:''}`;
}
export function abandonMission(s){if(!s.missions.active)throw new Error('You do not have an active mission.');const m=s.missions.active;m.status='abandoned';if(m.gangImpact?.kind==='gang-contract'&&m.gangImpact.status==='pending'){recordGangMission(s,m.gangImpact.gangId,{success:false,delta:-2,reason:`abandoned faction contract: ${m.id}`});m.gangImpact.status='failed';m.gangImpact.resolvedAt=Date.now();}s.missions.history.unshift(m);s.missions.active=null;addReputation(s,-1);return 'Mission abandoned. Street reputation -1.'}

/** Rank currently generated mission offers without changing their briefing or state. */
export function recommendMissionOffer(s, comfortDifficulty = 4) {
 const completed = (s?.missions?.completed || []).map(x => typeof x === 'string' ? x : x?.id).filter(Boolean);
 if (s?.missions?.active?.id) completed.push(s.missions.active.id);
 return selectMissionOffer(s?.missions?.offers || [], {
   level: s?.player?.progression?.level || 1,
   reputation: s?.player?.progression?.streetRep || 0,
   comfortDifficulty
 }, completed);
}
