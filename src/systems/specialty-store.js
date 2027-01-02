import {ITEMS,WEAPONS} from '../content/catalogs/rpg.js';
import {MONTHLY_PROMOTIONS} from '../content/catalogs/monthly-promotions.js';
export const SPECIALTY_ITEMS=Object.freeze([
 {id:'elite-protection',name:'Elite Protection Suit',category:'Protection',type:'item',itemId:'elite-protection-suit',cost:20,level:8,description:'High-tier protective equipment reserved for the Bus Token exchange.'},
 {id:'masterwork-rifle',name:'Masterwork Rifle',category:'Weapons',type:'item',itemId:'masterwork-rifle',cost:28,level:12,description:'A rare high-tier weapon from the specialty inventory.'},
 {id:'elite-sidearm',name:'Elite Training Sidearm',category:'Weapons',type:'item',itemId:'elite-training-sidearm',cost:16,level:7,description:'A premium specialist sidearm.'},
 {id:'specialist-toolkit',name:'Specialist Toolkit',category:'Equipment',type:'item',itemId:'specialist-toolkit',cost:12,level:5,description:'A premium tool kit for advanced operations.'},
 {id:'armored-sedan',image:'/assets/road-vehicles/store_69charger.png',name:'Armored Executive Sedan',category:'Vehicles',type:'vehicle',cost:42,level:18,description:'A specialty vehicle with high defense and strong road performance.',vehicle:{id:'specialty-armored-sedan',name:'Armored Executive Sedan',speed:8,attack:14,defense:22,capacity:60,price:42000,level:18}},
 {id:'street-performance-bike',image:'/assets/road-vehicles/store_rx125.png',name:'Street Performance Bike',category:'Vehicles',type:'vehicle',cost:26,level:10,description:'A lightweight high-speed vehicle for fast city movement.',vehicle:{id:'specialty-performance-bike',name:'Street Performance Bike',speed:18,attack:5,defense:7,capacity:15,price:26000,level:10}},
 {id:'rare-collectible',name:'Rare Collector Pin',category:'Collectibles',type:'item',itemId:'collectible-pin',cost:6,level:2,description:'A limited collectible item available through the Bus Token exchange.'}
]);
const ensure=s=>{s.player.busTokens=Math.max(0,Math.floor(Number(s.player.busTokens)||0));s.specialtyStore||={purchases:[],redeemedCodes:[]};s.specialtyStore.purchases||=[];s.specialtyStore.redeemedCodes||=[];s.inventory||={items:[],equipped:{}};s.inventory.items||=[];s.vehicles||={owned:[],active:null};s.vehicles.owned||=[];return s.specialtyStore;};
export function purchaseSpecialtyItem(s,itemId){
 const store=ensure(s),item=SPECIALTY_ITEMS.find(x=>x.id===itemId);
 if(!item)throw new Error('Specialty item not found.');
 if((s.player.progression?.level||1)<item.level)throw new Error('Reach level '+item.level+' to acquire this specialty item.');
 if(item.type==='vehicle'&&s.vehicles.owned.some(x=>x.id===item.vehicle.id))throw new Error('You already own this specialty vehicle.');
 if(s.player.busTokens<item.cost)throw new Error('You need '+item.cost+' Bus Tokens for this item.');
 if(item.type==='vehicle'){
  s.vehicles.owned.push({id:item.vehicle.id,name:item.vehicle.name,image:item.image,condition:100,fuel:100,value:item.vehicle.price,capacity:item.vehicle.capacity,speed:item.vehicle.speed,attack:item.vehicle.attack,defense:item.vehicle.defense,specialty:true});
 }else{
  const definition=[...ITEMS,...WEAPONS].find(x=>x.id===item.itemId);
  if(!definition)throw new Error('The specialty catalog references an unavailable item.');
  const row=s.inventory.items.find(x=>x.id===item.itemId);
  if(row)row.qty=(Number(row.qty)||0)+1;else s.inventory.items.push({id:item.itemId,qty:1});
 }
 s.player.busTokens-=item.cost;store.purchases.unshift({id:item.id,name:item.name,cost:item.cost,at:Date.now()});
 return item.name+' acquired for '+item.cost+' Bus Tokens.';
}
export function redeemMonthlyPromoCode(s,rawCode,{now=Date.now()}={}){
 const store=ensure(s),code=String(rawCode||'').trim();
 if(!/^[A-Za-z]{3}\.\d{4}\.[A-Za-z]+$/.test(code))throw new Error('Use the format Month.Year.RandomWord (example: Dec.2026.Cinder).');
 const promo=MONTHLY_PROMOTIONS.find(x=>x.code.toLowerCase()===code.toLowerCase());
 if(!promo)throw new Error('That promotional code is not active in this game version.');
 if(promo.startsAt&&now<Date.parse(promo.startsAt))throw new Error('That monthly promotional code is not active yet.');
 if(now>Date.parse(promo.expiresAt))throw new Error('That monthly promotional code has expired.');
 if(store.redeemedCodes.includes(promo.code.toLowerCase()))throw new Error('This promotional code has already been redeemed on this save.');
 const reward=Math.max(1,Math.floor(Number(promo.rewardTokens)||5));
 s.player.busTokens+=reward;store.redeemedCodes.push(promo.code.toLowerCase());
 store.purchases.unshift({id:'promo:'+promo.code,name:'Monthly promotional reward',cost:0,tokensAwarded:reward,at:Date.now()});
 return 'Promotional code accepted. +'+reward+' Bus Tokens.';
}
