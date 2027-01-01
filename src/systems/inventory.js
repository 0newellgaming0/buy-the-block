import {scaleBuff} from './difficulty.js';
import {ITEMS,WEAPONS,VEHICLES} from '../content/catalogs/rpg.js';
const CATALOG=[...ITEMS,...WEAPONS];
import {spend,earn} from './economy.js';
import {clamp,money} from '../core/constants.js';
import {activeHomeBuffs} from './property.js';
import {FORESTRY_ASSETS,WORLD_ASSET_CATALOG,UPLOADED_INVENTORY_ITEMS} from '../content/catalogs/uploaded-assets.js';
export function buyItem(s,id,quantity=1){const item=CATALOG.find(x=>x.id===id);if(!item)throw new Error('Item not found.');if(item.craftOnly)throw new Error(`${item.name} must be crafted before it can be acquired or installed.`);const amount=Math.max(1,Math.min(99,Math.floor(Number(quantity)||1)));if(s.player.progression.level<item.level)throw new Error(`Reach level ${item.level} to buy this item.`);if(!s.inventory.items.some(x=>x.id===id&&Number(x.qty)>0)&&inventoryLoad(s)>=inventoryCapacity(s))throw new Error('Your carrying capacity is full. Equip a backpack or sell an item type before buying more.');spend(s,item.price*amount,`Purchase: ${item.name} × ${amount}`);const row=s.inventory.items.find(x=>x.id===id);if(row)row.qty=(Number(row.qty)||0)+amount;else s.inventory.items.push({id,qty:amount});return `${amount} × ${item.name} added to your inventory.`}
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


// Modular recipe profiles keep crafting balanced by item function and unlock tier.
const recipeTier = item => Math.max(0,Math.floor((Math.max(1,Number(item.level)||1)-1)/4));
const qty = (base,tier,cap=8) => Math.max(1,Math.min(cap,base+tier));
export const CRAFTING_PROFILES = Object.freeze({
 food: Object.freeze({station:'Kitchen',category:'Food preparation',materials:item=>({ 'food-stock':Math.max(1,Math.min(5,Math.ceil(Math.max(8,Number(item.effect?.hunger)||18)/18))),...(Number(item.price)>=10||Number(item.effect?.hunger)>=20?{packaging:1}:{}) })}),
 drink: Object.freeze({station:'Beverage bench',category:'Drinks & hydration',materials:item=>({ 'food-stock':qty(1,recipeTier(item),3),...(Number(item.price)>=20?{packaging:1}:{}) })}),
 medical: Object.freeze({station:'Medical bench',category:'Medical supplies',materials:item=>({ 'medical-supplies':Math.max(1,Math.min(4,Math.ceil((Number(item.effect?.health)||18)/18))),packaging:1 })}),
 electronics: Object.freeze({station:'Electronics bench',category:'Electronics',materials:item=>({ 'electronic-components':qty(1,recipeTier(item),4),'repair-parts':qty(1,Math.floor(recipeTier(item)/2),3),'fastener-kit':1 })}),
 weapons: Object.freeze({station:'Metal workshop',category:'Weapons & training gear',materials:item=>({ 'salvaged-steel-pallet':qty(2,recipeTier(item),6),'repair-parts':qty(1,Math.floor(recipeTier(item)/2),4),'fastener-kit':qty(1,Math.floor(recipeTier(item)/2),3) })}),
 protection: Object.freeze({station:'Protective-gear workshop',category:'Protection & armor',materials:item=>({ 'heavy-fabric':qty(2,recipeTier(item),6),'foam-padding':qty(1,recipeTier(item),4),'fastener-kit':qty(1,Math.floor(recipeTier(item)/2),3) })}),
 carrying: Object.freeze({station:'Sewing & assembly bench',category:'Bags & carrying gear',materials:item=>({ 'heavy-fabric':qty(2,recipeTier(item),7),'fastener-kit':qty(1,Math.floor(recipeTier(item)/2),4),packaging:1 })}),
 training: Object.freeze({station:'Training-equipment bench',category:'Training equipment',materials:item=>({ 'heavy-fabric':qty(1,recipeTier(item),4),'foam-padding':qty(1,recipeTier(item),4),'fastener-kit':1 })}),
 furniture: Object.freeze({station:'Carpentry bench',category:'Furniture & storage',materials:item=>({'wood-planks':qty(item.id==='folding-chair'?2:3,recipeTier(item),8),'wood-boards':qty(item.id==='folding-chair'?1:2,recipeTier(item),6),...(item.id==='workbench'?{'broken-tree-01':1}:item.id==='bookshelf'?{'broken-tree-02':1}:{}),'fastener-kit':qty(1,Math.floor(recipeTier(item)/2),4),...(item.id==='bookshelf'||item.id==='workbench'?{'steel-stock':1}:{}),...(['side-table','bookshelf','workbench'].includes(item.id)?{'salvaged-mixed-metal-pallet':1}:{})})}),
 camping: Object.freeze({station:'Sewing & outdoor bench',category:'Camping & outdoor gear',materials:item=>({'cloth-roll':qty(1,recipeTier(item),4),'thread-spool':1,'wood-planks':item.id==='camp-kit'?2:1,'wood-boards':1,'packaging':1})}),
 medicalWrap: Object.freeze({station:'Medical bench',category:'Bandages & dressings',materials:item=>({'medical-supplies':qty(1,recipeTier(item),4),'heavy-fabric':1,'thread-spool':1,'packaging':1})}),

 tools: Object.freeze({station:'Repair workshop',category:'Tools & repair',materials:item=>({ 'salvaged-metal-offcuts-pallet':qty(1,recipeTier(item),5),'repair-parts':qty(1,recipeTier(item),5),'fastener-kit':1,...(['hammer','hand-saw','wrench','screwdriver'].includes(item.id)?{'wood-boards':1}:{}) })}),
 utility: Object.freeze({station:'General workshop',category:'Utility & supplies',materials:item=>({ 'repair-parts':qty(1,recipeTier(item),5),packaging:1 })}),
 collectibles: Object.freeze({station:'Finishing bench',category:'Collectibles',materials:item=>({ 'salvaged-mixed-metal-pallet':qty(1,recipeTier(item),3),packaging:1 })})
});
function profileFor(item){
 if(/^asset-item-carpentrytable-prefab(?:01)?$/.test(item.id))return CRAFTING_PROFILES.tools;
 if(item.category==='Medical'&&['bandage-roll','gauze-wrap'].includes(item.id))return CRAFTING_PROFILES.medicalWrap;
 if(item.slot==='camping'||item.id==='camp-kit')return CRAFTING_PROFILES.camping;
 if(item.category==='Furniture'||item.category==='Storage'||item.slot==='furniture')return CRAFTING_PROFILES.furniture;
 if(item.type==='consumable'&&item.category==='Food')return CRAFTING_PROFILES.food;
 if(item.type==='consumable'&&item.category==='Drink')return CRAFTING_PROFILES.drink;
 if(item.type==='consumable')return CRAFTING_PROFILES.medical;
 if(item.type==='equipment'&&item.slot==='device')return CRAFTING_PROFILES.electronics;
 if(item.type==='equipment'&&item.slot==='weapon')return CRAFTING_PROFILES.weapons;
 if(item.type==='equipment'&&['backpack','belt','outfit'].includes(item.slot))return CRAFTING_PROFILES.carrying;
 if(item.type==='equipment'&&item.slot==='training')return CRAFTING_PROFILES.training;
 if(item.type==='equipment'&&['armor','head','arms','legs','hands','feet','medical'].includes(item.slot))return CRAFTING_PROFILES.protection;
 if(item.type==='equipment'&&item.slot==='tool')return CRAFTING_PROFILES.tools;
 if(item.type==='supply'){
  const name=String(item.name||'');
  if(/water|drink|beverage/i.test(name))return CRAFTING_PROFILES.drink;
  if(/food|snack|meal/i.test(name))return CRAFTING_PROFILES.food;
  if(/first.?aid|medical|bandage|health/i.test(name))return CRAFTING_PROFILES.medical;
  if(/charger|phone|electronic/i.test(name))return CRAFTING_PROFILES.electronics;
  if(/training|wrap|conditioning/i.test(name))return CRAFTING_PROFILES.training;
  if(/repair|tool|maintenance/i.test(name))return CRAFTING_PROFILES.tools;
  return CRAFTING_PROFILES.utility;
 }
 if(item.type==='collectible')return CRAFTING_PROFILES.collectibles;
 return CRAFTING_PROFILES.utility;
}
const recipeMaterialsFor = item => profileFor(item).materials(item);

// Crafting is opt-in. Marketplace-only products (phones, water, chargers, medical
// refills and progression/enhancement consumables) must never become recipes merely
// because they are present in the catalog.
export const CRAFTABLE_OUTPUT_IDS = Object.freeze(new Set([
 'apple','granola-bar','peanut-butter-sandwich','deli-sandwich',
 'chicken-rice-bowl','soul-food-plate','family-meal','meal-pack','recovery-meal',
 'sports-wraps','repair-kit','toolkit','work-gloves',
 'delivery-bag','daypack','courier-pack','field-duffel',
 'padded-jacket','reinforced-vest','impact-padding','knee-pads','elbow-pads',
 'training-shoes','utility-belt','first-aid-pouch',
 'protective-vest','street-baton','utility-blade','reinforced-club','compact-sidearm',
 'service-revolver','street-shotgun','patrol-rifle','ballistic-vest','reinforced-helmet',
 'heavy-duty-baton','reinforced-impact-gear','elite-training-sidearm','masterwork-rifle',
 'advanced-ballistic-vest','brass-knuckles','38-revolver','45-sidearm','50-hand-cannon','ar15-rifle',
 'asset-item-airpump01','asset-item-boots','asset-item-carjack','asset-item-carpentrytable-prefab','asset-item-chair04',
 'asset-item-stepstool','asset-item-table04','asset-item-tablechairs04-prefab','asset-item-tablechairsempty01-prefab','asset-item-tablechairsempty02-prefab','asset-item-officedesk01','asset-item-barrel01',
 'asset-item-barrel02','asset-item-barrel03','asset-item-bucketplasticblack','asset-item-bucketplasticblue','asset-item-bucketrusty','asset-item-carpentrytable-prefab01',
 'breakfast-sandwich','barbecue-plate','baked-goods-box','fruit-cup',
 'bandage-roll','gauze-wrap','sports-wrap','bedroll','folding-chair','side-table','bookshelf','workbench','storage-crate',
 'hammer','wrench','screwdriver','hand-saw','cordless-drill','flashlight','tool-chest',
 'cleaning-kit','first-aid','camp-kit','training-gloves','practice-baton','focus-mitts','training-shield','practice-staff','advanced-training-gloves','reinforced-carry-rig','advanced-footwear'
]));
export const CRAFT_RECIPES = Object.freeze(CATALOG
 .filter(item=>CRAFTABLE_OUTPUT_IDS.has(item.id)&&item.type!=='material'&&!item.foundOnly)
 .map(item=>{
  const profile=profileFor(item);
  return {
   id:`crafted-${item.id}`,
   name:`Craft ${item.name}`,
   icon:null,
   image:item.image||null,
   category:profile.category,
   station:profile.station,
   description:`Build ${item.name.toLowerCase()} at the ${profile.station.toLowerCase()} using the listed materials.`,
   level:Math.max(1,Number(item.level)||1),
   output:item.id,
   materials:recipeMaterialsFor(item)
  };
 }));
const storageAssetCapacity=asset=>{
 if(!asset)return 0;const file=asset.file||'';
 if(/xlGarage|garageBig|largeGarage|4bayGarage|warehouse/i.test(file))return 60;
 if(/garage|sawmillGarage|firewoodShed|hut|shed/i.test(file))return 30;
 if(/container|cageContainer|cargoContainer|storageEarthworks|coveredStorage/i.test(file))return 24;
 if(/woodenCrate|woodBox|smallWoodDeposit|barrel|waterBarrelRack|scrapPallet|brickStack|metalShelves/i.test(file))return 12;
 return 0;
};
export function inventoryCapacity(s){
 const packId=s.inventory?.equipped?.backpack,pack=CATALOG.find(x=>x.id===packId);
 const beltId=s.inventory?.equipped?.belt,belt=CATALOG.find(x=>x.id===beltId);
 const portableStorage=(s.inventory?.items||[]).reduce((total,row)=>{const item=UPLOADED_INVENTORY_ITEMS.find(x=>x.id===row.id);return total+Math.max(0,Number(item?.capacity)||0)*Math.max(0,Number(row.qty)||0);},0);
 const homeStorage=(s.housing?.properties||[]).filter(home=>home.owner==='player').reduce((total,home)=>total+(home.installedAssets||[]).reduce((sum,row)=>sum+storageAssetCapacity(WORLD_ASSET_CATALOG.find(asset=>asset.id===row.assetId)),0),0);
 const areaId=s.forestry?.selectedArea||'pine-ridge',installed=s.forestry?.siteAssets?.[areaId]||[];
 const siteStorage=installed.reduce((total,row)=>total+storageAssetCapacity(WORLD_ASSET_CATALOG.find(asset=>asset.id===row.assetId)),0);
 return 12+(pack?.capacity||0)+(belt?.capacity||0)+(activeHomeBuffs(s).storage||0)+portableStorage+homeStorage+siteStorage;
}
export function inventoryLoad(s){return new Set((s.inventory?.items||[]).filter(row=>Number(row.qty)>0).map(row=>row.id)).size}
export function craftItem(s,recipeId){
 const recipe=CRAFT_RECIPES.find(x=>x.id===recipeId);
 if(!recipe)throw new Error('Crafting recipe not found.');
 if((Number(s.player?.progression?.level)||1)<recipe.level)throw new Error(`Reach level ${recipe.level} to craft this item.`);
 if(recipe.station==='Carpentry bench'&&!/^asset-item-carpentrytable-prefab(?:01)?$/.test(recipe.output)){const home=(s.housing?.properties||[]).find(x=>x.id===s.housing?.currentHomeId&&x.owner==='player'&&x.occupant==='player'),hasStation=(home?.installedAssets||[]).some(row=>/carpentryTable/i.test(WORLD_ASSET_CATALOG.find(asset=>asset.id===row.assetId)?.file||''));if(!hasStation)throw new Error('Craft and install a carpentry workbench before using carpentry recipes.');}
 const inventory=s.inventory?.items||[];
 const craftingDiscount=Math.max(0,Math.min(25,Number(activeHomeBuffs(s).craftingDiscount)||0));
 const requirements=Object.entries(recipe.materials||{}).map(([id,required])=>[id,Math.max(1,Math.ceil(required*(1-craftingDiscount/100)))]);
 if(!requirements.length)throw new Error('This recipe has no valid material requirements.');
 for(const [id,required] of requirements){
  const material=ITEMS.find(x=>x.id===id&&x.type==='material');
  if(!material||!Number.isInteger(required)||required<1)throw new Error(`Recipe contains an invalid material requirement: ${id}.`);
  const owned=inventory.find(x=>x.id===id)?.qty||0;
  if(owned<required)throw new Error(`You need ${required} × ${material.name}.`);
 }
 const projected=inventory.map(row=>({...row}));
 for(const [id,required] of requirements){const row=projected.find(x=>x.id===id);row.qty-=required;}
 const remaining=projected.filter(row=>row.qty>0);const projectedOutput=remaining.find(row=>row.id===recipe.output);if(projectedOutput)projectedOutput.qty++;else remaining.push({id:recipe.output,qty:1});
 if(inventoryLoad({inventory:{items:remaining}})>inventoryCapacity(s))throw new Error('Your carrying capacity is full. Free an inventory slot before crafting.');
 for(const [id,required] of requirements)inventory.find(x=>x.id===id).qty-=required;
 s.inventory.items=inventory.filter(x=>Number(x.qty)>0);
 const output=s.inventory.items.find(x=>x.id===recipe.output);
 if(output)output.qty=Math.max(0,Number(output.qty)||0)+1;
 else s.inventory.items.push({id:recipe.output,qty:1});
 if(!Array.isArray(s.events))s.events=[];
 s.events.unshift({at:Date.now(),text:`Crafted ${recipe.name} at the ${recipe.station}.`});
 return `${recipe.name} crafted successfully.`;
}
