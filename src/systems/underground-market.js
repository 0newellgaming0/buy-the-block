import {TRADE_GOODS,DRUG_LABS,LAB_RECIPES} from '../content/catalogs/underground-market.js';
import {LOOT_CACHE_ASSETS} from '../content/catalogs/uploaded-assets.js';
import {spend,earn} from './economy.js';
import {inventoryCapacity,inventoryLoad} from './inventory.js';
import {awardXp,addHeat,addReputation} from './progression.js';
const ensure=s=>{s.undergroundMarket||={prices:{},lastShiftAt:Date.now(),labs:[],production:[]};s.undergroundMarket.prices||={};s.undergroundMarket.labs||=[];s.undergroundMarket.production||=[];s.undergroundMarket.buyerOffers=Array.isArray(s.undergroundMarket.buyerOffers)?s.undergroundMarket.buyerOffers:[];s.undergroundMarket.activeSale=s.undergroundMarket.activeSale||null;s.undergroundMarket.salesCompleted=Math.max(0,Number(s.undergroundMarket.salesCompleted)||0);for(const lab of s.undergroundMarket.labs){if(!lab.facility)lab.facility=DRUG_LABS.find(x=>x.id===lab.id)?.facility||'lab';}return s.undergroundMarket;};
export function marketPrice(s,id,now=Date.now()){const m=ensure(s),g=TRADE_GOODS.find(x=>x.id===id);if(!g)throw new Error('Trade good not found.');if(!m.prices[id])m.prices[id]={value:g.basePrice,demand:1,supply:1,updatedAt:now};return Math.max(1,Math.round(m.prices[id].value));}
export function marketIndicators(s,id){marketPrice(s,id);const p=ensure(s).prices[id];return {demand:p.demand||1,supply:p.supply||1};}
export function shiftMarket(s,{random=Math.random,now=Date.now()}={}){const m=ensure(s);if(now-m.lastShiftAt<1800000)return 'Market prices have not shifted yet.';for(const g of TRADE_GOODS){const current=marketPrice(s,g.id,now),previous=m.prices[g.id];const demand=Math.max(.65,Math.min(1.55,(previous.demand||1)+(random()*2-1)*g.volatility));const supply=Math.max(.65,Math.min(1.55,(previous.supply||1)+(random()*2-1)*g.volatility));const swing=(random()*.12)-.06;m.prices[g.id]={value:Math.max(1,Math.round(g.basePrice*(demand/supply)*(1+swing))),demand,supply,updatedAt:now};}m.lastShiftAt=now;return 'The street market shifted. Review current prices before trading.';}
export function buyTradeGood(s,id,qty=1){const g=TRADE_GOODS.find(x=>x.id===id);if(!g)throw new Error('Trade good unavailable.');if(s.player.progression.level<g.unlock)throw new Error(`Reach level ${g.unlock} to access this market listing.`);qty=Math.max(1,Math.min(25,Math.floor(Number(qty)||1)));if(!s.inventory.items.some(x=>x.id===id&&Number(x.qty)>0)&&inventoryLoad(s)>=inventoryCapacity(s))throw new Error('Your carrying capacity is full. Equip a backpack or sell an item type first.');const price=marketPrice(s,id)*qty;spend(s,price,`Market purchase: ${g.name} ×${qty}`);const inv=s.inventory.items,row=inv.find(x=>x.id===id);if(row)row.qty+=qty;else inv.push({id,qty});return `Purchased ${g.name} ×${qty} for ${price}.`;}
export function sellTradeGood(s,id,qty=1){const g=TRADE_GOODS.find(x=>x.id===id),row=s.inventory.items.find(x=>x.id===id);if(!g||!row)throw new Error('You do not have this trade good.');qty=Math.max(1,Math.min(row.qty,Math.floor(Number(qty)||1)));row.qty-=qty;s.inventory.items=s.inventory.items.filter(x=>x.qty>0);const total=Math.round(marketPrice(s,id)*qty*.82);earn(s,total,`Market sale: ${g.name} ×${qty}`);return `Sold ${g.name} ×${qty} for ${total}.`;}
export function buyDrugLab(s,id){const d=DRUG_LABS.find(x=>x.id===id);if(!d)throw new Error('Lab listing not found.');if(s.player.progression.level<d.level)throw new Error(`Reach level ${d.level} to acquire this lab.`);const m=ensure(s);if(m.labs.some(x=>x.id===id))throw new Error('You already own this lab.');spend(s,d.price,`Lab acquisition: ${d.name}`);m.labs.push({id,owner:s.player.name,formerOwner:'Dr. Ellis Ward',condition:100,batches:0,capacity:d.capacity,facility:d.facility||'lab'});return `${d.name} acquired. Production recipes are now available.`;}
export function startLabProduction(s,labId,recipeId){const m=ensure(s),lab=m.labs.find(x=>x.id===labId),recipe=LAB_RECIPES.find(x=>x.id===recipeId);if(!lab||!recipe)throw new Error('Select an owned facility and valid recipe.');if((lab.facility||'lab')!==(recipe.facility||'lab'))throw new Error('This production recipe requires a '+(recipe.facility||'lab')+' facility.');if(s.player.progression.level<recipe.level)throw new Error(`Reach level ${recipe.level} to unlock this recipe.`);for(const [id,n] of Object.entries(recipe.requiredEquipment||{})){if((s.inventory.items.find(x=>x.id===id)?.qty||0)<n)throw new Error(`Greenhouse production requires reusable equipment: ${id} ×${n}.`);}if(m.production.some(x=>x.labId===labId&&!x.completed))throw new Error('This lab already has a batch in production.');for(const [id,n] of Object.entries(recipe.inputs)){if((s.inventory.items.find(x=>x.id===id)?.qty||0)<n)throw new Error(`Missing ${n} × ${id}.`);}for(const [id,n] of Object.entries(recipe.inputs)){const row=s.inventory.items.find(x=>x.id===id);row.qty-=n;}s.inventory.items=s.inventory.items.filter(x=>x.qty>0);m.production.push({id:`batch-${Date.now()}`,labId,recipeId,startedAt:Date.now(),completesAt:Date.now()+recipe.durationMs,completed:false});return `${recipe.name} entered production. It will complete in ${Math.round(recipe.durationMs/60000)} minutes.`;}
export function collectLabProduction(s,batchId,now=Date.now()){const m=ensure(s),b=m.production.find(x=>x.id===batchId);if(!b||b.completed)throw new Error('Production batch unavailable.');if(now<b.completesAt)throw new Error('This batch is still in production.');const recipe=LAB_RECIPES.find(x=>x.id===b.recipeId),row=s.inventory.items.find(x=>x.id===recipe.output);if(row)row.qty+=recipe.quantity;else s.inventory.items.push({id:recipe.output,qty:recipe.quantity});b.completed=true;const lab=m.labs.find(x=>x.id===b.labId);if(lab)lab.batches++;return `Collected ${recipe.name}: ${recipe.quantity} × ${recipe.output}.`;}
export function resolveMarketLoot(s,{random=Math.random}={}){const pools=TRADE_GOODS.filter(x=>x.category!=='Lab materials'&&s.player.progression.level>=x.unlock);if(random()>.42)return 'No trade goods were recovered this time.';const item=pools[Math.floor(random()*pools.length)];const qty=random()>.82?2:1;const row=s.inventory.items.find(x=>x.id===item.id);if(row)row.qty+=qty;else s.inventory.items.push({id:item.id,qty});const cache=LOOT_CACHE_ASSETS[Math.floor(random()*Math.max(1,LOOT_CACHE_ASSETS.length))];s.events?.unshift({at:Date.now(),text:`Recovered market loot: ${item.name} ×${qty}.`,...(cache?{image:cache.path,imageAlt:cache.name,assetId:cache.id}:{})});return `Recovered market loot: ${item.name} ×${qty}.`;}

const BUYER_CONTACTS=['Milo “Two-Times” Grant','Renee Carter','Duke Mercer','Tasha Greene','Nia Brooks','Eddie “Quick Count” Hall'];
const BUYER_DISTRICTS=['The Bottom','Market Row','Rail Yards','Uptown','Riverfront','The Cut'];
export function refreshUndergroundBuyers(s,{random=Math.random,now=Date.now()}={}){
 const m=ensure(s);if(m.activeSale)throw new Error('Complete or cancel your accepted buyer order before finding more buyers.');
 const goods=TRADE_GOODS.filter(g=>g.category!=='Lab materials'&&s.player.progression.level>=g.unlock);
 if(!goods.length)throw new Error('No buyer listings are available at your current level.');
 m.buyerOffers=Array.from({length:3},(_,index)=>{
  const good=goods[Math.floor(random()*goods.length)],quantity=1+Math.floor(random()*4);
  const unitPrice=Math.max(1,Math.round(marketPrice(s,good.id,now)*(1.08+random()*.32)));
  return {id:`buyer-${now}-${index}`,contact:BUYER_CONTACTS[Math.floor(random()*BUYER_CONTACTS.length)],district:BUYER_DISTRICTS[Math.floor(random()*BUYER_DISTRICTS.length)],goodId:good.id,quantity,unitPrice,total:unitPrice*quantity,heat:2+Math.floor(random()*7),xp:10+Math.floor(random()*12),rep:1+Math.floor(random()*3),createdAt:now,expiresAt:now+45*60*1000};
 });
 return `Found ${m.buyerOffers.length} buyer leads. Compare their requested goods, quantities and offers.`;
}
export function acceptUndergroundBuyer(s,offerId,now=Date.now()){
 const m=ensure(s);if(m.activeSale)throw new Error('You already accepted a buyer order. Complete or cancel it first.');
 const offer=m.buyerOffers.find(x=>x.id===offerId);if(!offer)throw new Error('That buyer lead is no longer available.');
 if(now>offer.expiresAt)throw new Error('That buyer lead has expired. Find new buyers.');
 const good=TRADE_GOODS.find(x=>x.id===offer.goodId);if(!good)throw new Error('The requested trade good is unavailable.');
 m.activeSale={...offer,acceptedAt:now,status:'accepted'};
 return `Buyer ${offer.contact} reserved an order for ${offer.quantity} × ${good.name}. Bring the requested stock to ${offer.district} and complete the sale.`;
}
export function completeUndergroundSale(s,{now=Date.now()}={}){
 const m=ensure(s),sale=m.activeSale;if(!sale||sale.status!=='accepted')throw new Error('Accept a buyer lead before completing a sale.');
 const good=TRADE_GOODS.find(x=>x.id===sale.goodId),row=s.inventory.items.find(x=>x.id===sale.goodId);
 if(!good||!row||Number(row.qty)<sale.quantity)throw new Error(`You need ${sale.quantity} × ${good?.name||sale.goodId} in inventory to complete this sale.`);
 row.qty-=sale.quantity;s.inventory.items=s.inventory.items.filter(x=>Number(x.qty)>0);
 const paid=earn(s,sale.total,`Underground buyer sale: ${good.name} ×${sale.quantity}`);
 addHeat(s,sale.heat);awardXp(s,sale.xp);addReputation(s,sale.rep);
 m.salesCompleted++;m.lastSaleAt=now;m.buyerOffers=m.buyerOffers.filter(x=>x.id!==sale.id);m.activeSale=null;
 s.events.unshift({at:now,text:`Buyer sale completed in ${sale.district}: ${good.name} ×${sale.quantity} for $${paid}. Heat +${sale.heat}.`});
 return `Sale complete. ${sale.contact} paid $${paid} for ${sale.quantity} × ${good.name}. +${sale.xp} XP, +${sale.rep} reputation and +${sale.heat} heat.`;
}
export function cancelUndergroundSale(s){
 const m=ensure(s);if(!m.activeSale)throw new Error('There is no accepted buyer order to cancel.');
 const contact=m.activeSale.contact;m.activeSale=null;return `Cancelled the accepted buyer order from ${contact}. Your inventory was not changed.`;
}
