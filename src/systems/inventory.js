import {scaleBuff} from './difficulty.js';
import {ITEMS,WEAPONS,VEHICLES} from '../content/catalogs/rpg.js';
const CATALOG=[...ITEMS,...WEAPONS];
import {spend,earn} from './economy.js';
import {clamp,money} from '../core/constants.js';
import {activeHomeBuffs} from './property.js';
export function buyItem(s,id){const item=CATALOG.find(x=>x.id===id);if(!item)throw new Error('Item not found.');if(s.player.progression.level<item.level)throw new Error(`Reach level ${item.level} to buy this item.`);if(inventoryLoad(s)>=inventoryCapacity(s))throw new Error('Your carrying capacity is full. Equip a backpack or sell items before buying more.');spend(s,item.price,`Purchase: ${item.name}`);const row=s.inventory.items.find(x=>x.id===id);if(row)row.qty++;else s.inventory.items.push({id,qty:1});return `${item.name} added to your inventory.`}
export function addInventoryCopy(s,id){
 const row=(s.inventory.items||[]).find(x=>x.id===id);
 if(row)row.qty=Math.max(0,Number(row.qty)||0)+1;
 else s.inventory.items.push({id,qty:1});
}
export function removeInventoryCopy(s,id){
 const row=(s.inventory.items||[]).find(x=>x.id===id&&Number(x.qty)>0);
 if(!row)return false;
 row.qty=Math.max(0,Number(row.qty)-1);
 s.inventory.items=s.inventory.items.filter(x=>Number(x.qty)>0);
 return true;
}
export function equipItem(s,id){
 const item=CATALOG.find(x=>x.id===id&&x.type==='equipment');
 if(!item)throw new Error('That equipment cannot be equipped.');
 const row=s.inventory.items.find(x=>x.id===id&&x.qty>0);
 if(!row)throw new Error('You do not own an available copy of that item.');
 const previous=s.inventory.equipped[item.slot];
 if(previous===id)throw new Error('That item is already equipped in this slot.');
 if(['backpack','belt'].includes(item.slot)){
  const nextItems=(s.inventory.items||[]).map(x=>({...x}));
  const target=nextItems.find(x=>x.id===id&&Number(x.qty)>0);if(target)target.qty--;
  if(previous){const old=nextItems.find(x=>x.id===previous);if(old)old.qty++;else nextItems.push({id:previous,qty:1});}
  const availableItems=nextItems.filter(x=>Number(x.qty)>0);
  const next= {...s,inventory:{...s.inventory,items:availableItems,equipped:{...s.inventory.equipped,[item.slot]:id}}};
  if(inventoryLoad(next)>inventoryCapacity(next))throw new Error('Move or sell items before replacing this capacity upgrade.');
 }
 if(previous)addInventoryCopy(s,previous);
 if(!removeInventoryCopy(s,id))throw new Error('You do not own an available copy of that item.');
 s.inventory.equipped[item.slot]=id;
 return `${item.name} equipped in ${item.slot}.`;
}
export function useItem(s,id){const item=CATALOG.find(x=>x.id===id&&x.type==='consumable');if(!item)throw new Error('That item cannot be used.');const row=s.inventory.items.find(x=>x.id===id&&x.qty>0);if(!row)throw new Error('You do not have that item.');for(const [k,v] of Object.entries(item.effect||{})){const homeFoodBonus=k==='hunger'&&item.category==='Food'?(activeHomeBuffs(s).hunger||0):0;const max=k==='energy'?(s.player.maxEnergy||100):k==='stamina'?(s.player.maxStamina||100):k==='health'?(s.player.maxHealth||100):100;s.player[k]=clamp((s.player[k]||0)+v+homeFoodBonus,0,max);}if(item.effect?.health){s.player.hospitalized=s.player.health<10;s.player.healthClock=s.player.healthClock||{updatedAt:Date.now(),remainderMs:0};s.player.healthClock.updatedAt=Date.now();s.player.healthClock.remainderMs=0;}row.qty--;s.inventory.items=s.inventory.items.filter(x=>x.qty>0);return `${item.name} used.`}
export function sellItem(s,id){const item=CATALOG.find(x=>x.id===id);const row=s.inventory.items.find(x=>x.id===id&&x.qty>0);if(!item||!row)throw new Error('You do not own that item.');if(Object.values(s.inventory.equipped).includes(id)||(s.gangs?.roster||[]).some(member=>Object.values(member.equipment||{}).includes(id)))throw new Error('Unequip this item from all loadouts before selling it.');row.qty--;if(!row.qty)s.inventory.items=s.inventory.items.filter(x=>x.id!==id);const amount=Math.max(1,Math.floor(item.price*.45));earn(s,amount,`Sold ${item.name}`);return `${item.name} sold for ${money(amount)}.`}
export function equipmentBonuses(s){const result={social:0,technical:0,mission:0,delivery:0,combat:0,attack:0,defense:0,speed:0};for(const id of Object.values(s.inventory.equipped)){const item=CATALOG.find(x=>x.id===id);for(const [k,v] of Object.entries(item?.bonus||{}))result[k]=(result[k]||0)+scaleBuff(s,v)}const active=VEHICLES.find(v=>v.id===s.vehicles?.active);if(active){result.attack+=active.attack||0;result.defense+=active.defense||0;result.speed+=active.speed||0;}return result}

export function unequipItem(s,slot){
 if(!s.inventory.equipped[slot])throw new Error('Nothing is equipped in that slot.');
 const id=s.inventory.equipped[slot];
 if(['backpack','belt'].includes(slot)){
  const nextEquipped=Object.fromEntries(Object.entries(s.inventory.equipped).filter(([key])=>key!==slot));
  const nextItems=(s.inventory.items||[]).map(x=>({...x}));
  const row=nextItems.find(x=>x.id===id);if(row)row.qty++;else nextItems.push({id,qty:1});
  const next={...s,inventory:{...s.inventory,equipped:nextEquipped,items:nextItems}};
  if(inventoryLoad(next)>inventoryCapacity(next))throw new Error('Move or sell items before removing this capacity upgrade.');
 }
 delete s.inventory.equipped[slot];addInventoryCopy(s,id);
 return `${CATALOG.find(x=>x.id===id)?.name||'Item'} unequipped and returned to inventory.`;
}


export const CRAFT_RECIPES = [
 {id:'crafted-daypack',name:'Handmade daypack',icon:'🎒',description:'A practical pack that adds 6 carrying capacity.',level:1,output:'daypack',materials:{'heavy-fabric':2,'fastener-kit':1}},
 {id:'crafted-padded-jacket',name:'Padded jacket',icon:'🧥',description:'Protective clothing for everyday defensive readiness.',level:2,output:'padded-jacket',materials:{'heavy-fabric':2,'foam-padding':1}},
 {id:'crafted-medical-pouch',name:'First-aid pouch',icon:'🩹',description:'A compact medical pouch for emergency readiness.',level:2,output:'first-aid-pouch',materials:{'heavy-fabric':1,'medical-supplies':2,'fastener-kit':1}},
 {id:'crafted-utility-belt',name:'Utility belt',icon:'🧰',description:'A tool belt that adds 5 carrying capacity.',level:2,output:'utility-belt',materials:{'heavy-fabric':1,'fastener-kit':2}}
];
export function inventoryCapacity(s){const packId=s.inventory?.equipped?.backpack;const pack=CATALOG.find(x=>x.id===packId);const beltId=s.inventory?.equipped?.belt;const belt=CATALOG.find(x=>x.id===beltId);return 12+(pack?.capacity||0)+(belt?.capacity||0)+(activeHomeBuffs(s).storage||0)}
export function inventoryLoad(s){return (s.inventory?.items||[]).reduce((n,row)=>n+Math.max(0,Number(row.qty)||0),0)}
export function craftItem(s,recipeId){const recipe=CRAFT_RECIPES.find(x=>x.id===recipeId);if(!recipe)throw new Error('Crafting recipe not found.');if(s.player.progression.level<recipe.level)throw new Error(`Reach level ${recipe.level} to craft this item.`);for(const [id,qty] of Object.entries(recipe.materials)){if((s.inventory.items.find(x=>x.id===id)?.qty||0)<qty)throw new Error(`You need ${qty} × ${CATALOG.find(x=>x.id===id)?.name||id}.`)}for(const [id,qty] of Object.entries(recipe.materials)){const row=s.inventory.items.find(x=>x.id===id);row.qty-=qty} s.inventory.items=s.inventory.items.filter(x=>x.qty>0);const row=s.inventory.items.find(x=>x.id===recipe.output);if(row)row.qty++;else s.inventory.items.push({id:recipe.output,qty:1});s.events.unshift({at:Date.now(),text:`Crafted ${recipe.name}.`});return `${recipe.name} crafted successfully.`}
