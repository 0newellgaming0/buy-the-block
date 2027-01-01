import {VEHICLES} from '../content/catalogs/rpg.js';
import {spend} from './economy.js';
import {BUSINESS_LISTINGS} from '../content/catalogs/businesses.js';
import {INDUSTRIAL_ASSETS} from '../content/catalogs/uploaded-assets.js';
export const TRAILER_CATALOG=Object.freeze([{id:'steel-drop-deck-trailer',name:'Steel Drop-Deck Utility Trailer',assetId:INDUSTRIAL_ASSETS.find(x=>x.file==='store_steelDropDeck.png')?.id||null,image:INDUSTRIAL_ASSETS.find(x=>x.file==='store_steelDropDeck.png')?.path||'/assets/industrial-construction/store_steelDropDeck.png',price:9800,level:12,capacity:240,description:'A heavy-duty drop-deck trailer that adds 240 cargo capacity to a compatible owned truck for large logistics and delivery contracts.'}]);
export function buyTrailer(s,id){const trailer=TRAILER_CATALOG.find(x=>x.id===id);if(!trailer)throw new Error('Trailer listing not found.');if((Number(s.player.progression.level)||1)<trailer.level)throw new Error(`Reach level ${trailer.level} to purchase this trailer.`);s.vehicles.trailers??=[];if(s.vehicles.trailers.some(x=>x.id===id))throw new Error('You already own this trailer.');spend(s,trailer.price,`Trailer purchase: ${trailer.name}`);s.vehicles.trailers.push({id,assetId:trailer.assetId,capacity:trailer.capacity,condition:100,purchasedAt:Date.now()});s.events.unshift({at:Date.now(),text:`You acquired a ${trailer.name}. Its cargo capacity is available to eligible work vehicles.`});return `${trailer.name} purchased.`;}
export function vehicleCargoCapacity(s,row){const definition=VEHICLES.find(x=>x.id===row?.id)||VEHICLES.find(x=>x.assetId&&x.assetId===row?.assetId)||row||{};const base=Math.max(0,Number(row?.capacity)||Number(definition.capacity)||0);const trailerCapacity=(s.vehicles?.trailers||[]).reduce((sum,t)=>sum+Math.max(0,Number(t.capacity)||Number(TRAILER_CATALOG.find(x=>x.id===t.id)?.capacity)||0),0);return base+trailerCapacity;}
export function buyVehicle(s,id){const v=VEHICLES.find(x=>x.id===id);if(!v)throw new Error('Vehicle not found.');if(s.player.progression.level<v.level)throw new Error(`Reach level ${v.level} to purchase this vehicle.`);if(s.vehicles.owned.some(x=>x.id===id))throw new Error('You already own this vehicle.');spend(s,v.price,`Vehicle purchase: ${v.name}`);s.vehicles.owned.push({id,condition:100,fuel:100,tirePressure:100,tireWearUpdatedAt:Date.now(),tireWearRemainderMs:0,value:v.price,capacity:Math.max(10,Number(v.capacity)||10)});if(!s.vehicles.active)s.vehicles.active=id;s.events.unshift({at:Date.now(),text:`You acquired a ${v.name}. Travel and business options have expanded.`});return `${v.name} is now yours.`}
export function setActiveVehicle(s,id){if(!s.vehicles.owned.some(x=>x.id===id))throw new Error('You do not own that vehicle.');s.vehicles.active=id;return `${VEHICLES.find(x=>x.id===id)?.name||s.vehicles.owned.find(x=>x.id===id)?.name||id} selected.`}
export function maintainVehicle(s,id){const row=s.vehicles.owned.find(x=>x.id===id);if(!row)throw new Error('Vehicle not found.');spend(s,45,`Vehicle maintenance: ${VEHICLES.find(x=>x.id===id)?.name||row.name||id}`);row.condition=Math.min(100,row.condition+35);row.fuel=Math.min(100,row.fuel+50);return 'Vehicle maintained and refueled.'}

export function advanceVehicleWear(s,now=Date.now()){
 let changed=false;for(const vehicle of s.vehicles?.owned||[]){
  const last=Number(vehicle.tireWearUpdatedAt)||now,elapsed=Math.max(0,Math.min(30*86400000,now-last));
  const total=Math.max(0,Number(vehicle.tireWearRemainderMs)||0)+elapsed,loss=Math.floor(total/(4*3600000));
  vehicle.tirePressure=Math.max(0,Math.min(100,Number(vehicle.tirePressure??100)-loss));
  vehicle.tireWearRemainderMs=total%(4*3600000);vehicle.tireWearUpdatedAt=now;
  if(loss)changed=true;
 }
 return changed;
}
export function serviceVehicleAtBusiness(s,businessId){
 const owned=(s.businessAssets||[]).find(x=>x.id===businessId),definition=BUSINESS_LISTINGS.find(x=>x.id===businessId);
 if(!definition)throw new Error('Automotive service location not found.');
 const vehicle=(s.vehicles?.owned||[]).find(x=>x.id===s.vehicles?.active);
 if(!vehicle)throw new Error('Select an owned vehicle before booking service.');
 if(definition.serviceType==='fuel-and-tire-air'){
  advanceVehicleWear(s);const restored=Math.min(20,100-(Number(vehicle.tirePressure??100)));
  if(restored<=0)throw new Error('The selected vehicle tire pressure is already full.');
  spend(s,5,'Community gas-station tire air service');vehicle.tirePressure=(Number(vehicle.tirePressure??100))+restored;
  return `${definition.name} restored ${restored}% tire pressure at the community gas station.`;
 }
 if(definition.serviceType==='vehicle-repair'){
  const restored=Math.min(60,100-(Number(vehicle.condition)||0));if(restored<=0)throw new Error('The selected vehicle does not need a mechanical repair.');
  const cost=650;spend(s,cost,'Forge shop vehicle repair');vehicle.condition=(Number(vehicle.condition)||0)+restored;
  s.events?.unshift({at:Date.now(),text:`${definition.name} repaired ${vehicle.id} by ${restored}%.`});
  return `${definition.name} completed mechanical repairs. Vehicle condition +${restored}%.`;
 }
 if(definition.serviceType==='tire-service'){
  advanceVehicleWear(s);const restored=Math.min(70,100-(Number(vehicle.tirePressure??100)));
  if(restored<=0)throw new Error('The selected vehicle tire pressure is already full.');
  spend(s,420,'Tire and wheel service');vehicle.tirePressure=(Number(vehicle.tirePressure??100))+restored;
  return `${definition.name} completed tire service. Tire pressure +${restored}%.`;
 }
 throw new Error('This business does not provide vehicle repair or tire service.');
}
