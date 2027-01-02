import {ITEMS,VEHICLES} from '../content/catalogs/rpg.js';
import {BUSINESS_LISTINGS} from '../content/catalogs/businesses.js';
import {CONSTRUCTION_MATERIAL_ITEMS,ROAD_VEHICLE_ASSETS,INDUSTRIAL_ASSETS} from '../content/catalogs/uploaded-assets.js';
import {spend} from './economy.js';
import {inventoryCapacity,inventoryLoad} from './inventory.js';

const RECIPES=Object.freeze({
 bakery:[
  {id:'baked-goods-box',name:'Baked goods box',output:'baked-goods-box',quantity:2,seconds:900,inputs:{'food-stock':3,packaging:1}},
  {id:'breakfast-sandwich',name:'Breakfast sandwiches',output:'breakfast-sandwich',quantity:3,seconds:720,inputs:{'food-stock':2,packaging:1}}
 ],
 dairy:[
  {id:'fruit-cup',name:'Fresh fruit cups',output:'fruit-cup',quantity:3,seconds:600,inputs:{apple:2,'food-stock':1,packaging:1}},
  {id:'family-meal',name:'Chilled family meal packs',output:'family-meal',quantity:2,seconds:1200,inputs:{'food-stock':4,packaging:2}}
 ],
 cement:[{id:'concrete-mix-batch',name:'Ready-mix concrete batch',output:'concrete-mix',quantity:8,seconds:1800,requiredEquipment:['store_cementMixer.png'],inputs:{'crushed-aggregate':5,'salvaged-metal-offcuts-pallet':2,packaging:2}}],
 metal:[{id:'steel-beam-batch',name:'Fabricated steel beam batch',output:'steel-beams',quantity:6,seconds:2100,inputs:{'salvaged-steel-pallet':3,'fastener-kit':2}}],
 oil:[{id:'crude-oil-extraction',name:'Crude oil extraction run',output:'raw-crude-oil',quantity:8,seconds:1800,inputs:{'repair-parts':2,'fastener-kit':1}}],
 refinery:[{id:'refined-fuel-batch',name:'Refined fuel batch',output:'refined-fuel',quantity:6,seconds:2400,inputs:{'raw-crude-oil':6,packaging:2}},{id:'industrial-lubricant-batch',name:'Industrial lubricant batch',output:'industrial-lubricant',quantity:4,seconds:1800,inputs:{'raw-crude-oil':3,'repair-parts':1,packaging:1}}],
 quarry:[{id:'quarry-stone-extraction',name:'Quarried stone extraction',output:'raw-stone',quantity:10,seconds:1200,inputs:{'repair-parts':1,'fastener-kit':1}}],
 aggregate:[{id:'graded-aggregate-batch',name:'Graded crushed aggregate',output:'crushed-aggregate',quantity:8,seconds:1500,inputs:{'raw-stone':6,packaging:1}}],
 lumber:[{id:'sawn-lumber-batch',name:'Sawn lumber production batch',outputs:{'wood-planks':4,'wood-boards':3,firewood:1},seconds:900,inputs:{'wood-logs':1}}],
 parts:[
  {id:'racing-engine-pallet',name:'Racing engine parts pallet',output:'asset-item-enginepallet',quantity:1,seconds:1800,inputs:{'salvaged-steel-pallet':4,'repair-parts':2,'fastener-kit':2}},
  {id:'performance-engine-pallet',name:'Performance engine parts pallet',output:'asset-item-enginepallet01',quantity:1,seconds:2400,inputs:{'salvaged-steel-pallet':4,'salvaged-metal-offcuts-pallet':2,'repair-parts':3,'fastener-kit':3}},
  {id:'racing-tire-pallet',name:'Racing tire pallet',output:'asset-item-tirespallet',quantity:1,seconds:1500,inputs:{'repair-parts':2,'fastener-kit':2,'salvaged-mixed-metal-pallet':2}},
  {id:'spark-plug-pallet',name:'Spark plug parts pallet',output:'asset-item-sparkplugspallet',quantity:2,seconds:1200,inputs:{'repair-parts':1,'fastener-kit':2,'salvaged-mixed-metal-pallet':1}},
  {id:'automotive-fastener-pallet',name:'Bolts and fasteners pallet',output:'asset-item-boltspallet',quantity:2,seconds:900,inputs:{'salvaged-metal-offcuts-pallet':2,'fastener-kit':1}}
 ],
 smuckers:[{id:'smuckers-fruit-jam',name:'Smucker’s fruit jam production',output:'smuckers-jam-jar',quantity:6,seconds:1500,inputs:{'raw-fruit-preserves':3,packaging:2}}],
 'jif-peanut-butter':[{id:'jif-peanut-butter-run',name:'Jif peanut butter production',output:'jif-peanut-butter-jar',quantity:6,seconds:1800,inputs:{'raw-peanuts':4,packaging:2}}],
 'smart-glass':[{id:'smart-glass-panel-run',name:'Smart glass panel fabrication',output:'smart-glass-panel',quantity:3,seconds:2400,inputs:{'raw-glass-sheets':3,packaging:1}}],
 'folgers-coffee':[{id:'folgers-coffee-roast',name:'Folgers coffee roasting and packaging',output:'folgers-ground-coffee',quantity:6,seconds:1800,inputs:{'raw-coffee-beans':4,packaging:2}}]
});
const ensureInventory=s=>{s.inventory??={items:[],equipped:{}};s.inventory.items??=[];return s.inventory.items;};
const itemById=id=>ITEMS.find(x=>x.id===id);
const ownedBusiness=(s,id)=>{const owned=(s.businessAssets||[]).find(x=>x.id===id);if(!owned)throw new Error('Acquire this business before using its production or supply systems.');const definition=BUSINESS_LISTINGS.find(x=>x.id===id);if(!definition)throw new Error('Business definition not found.');return {owned,definition};};
export function businessProductionRecipes(definition){
 const type=definition?.productionType;
 return (RECIPES[type]||[]).map(recipe=>({...recipe,inputs:{...recipe.inputs},...(recipe.outputs?{outputs:{...recipe.outputs}}:{}),...(recipe.requiredEquipment?{requiredEquipment:[...recipe.requiredEquipment]}:{})}));
}
export function startBusinessProduction(s,businessId,recipeId,{now=Date.now()}={}){
 const {owned,definition}=ownedBusiness(s,businessId),recipe=businessProductionRecipes(definition).find(x=>x.id===recipeId);
 if(!recipe)throw new Error('This business does not offer that production recipe.');
 for(const file of recipe.requiredEquipment||[]){const required=INDUSTRIAL_ASSETS.find(asset=>asset.file===file),installed=(owned.equipment||[]).some(row=>row.assetId===required?.id);if(!required||!installed)throw new Error(`${definition.name} production requires ${required?.name||file}. Purchase the required facility machinery before starting this recipe.`);}
 owned.productionBatches??=[];
 if(owned.productionBatches.some(x=>x.recipeId===recipeId&&x.status==='running'))throw new Error('That recipe is already running at this production point.');
 const rows=ensureInventory(s);
 for(const [id,qty] of Object.entries(recipe.inputs)){
  const item=itemById(id),row=rows.find(x=>x.id===id);
  if(!item||!row||Number(row.qty)<qty)throw new Error(`Production requires ${qty} × ${item?.name||id}.`);
 }
 const outputs=recipe.outputs?Object.entries(recipe.outputs).map(([id,quantity])=>({id,quantity:Math.max(1,Math.floor(Number(quantity)||1))})):[{id:recipe.output,quantity:Math.max(1,Math.floor(Number(recipe.quantity)||1))}];
 if(!outputs.length||outputs.some(row=>!itemById(row.id)))throw new Error('One or more production outputs are missing from the item catalog.');
 const projected=new Map(rows.filter(x=>Number(x.qty)>0).map(x=>[x.id,Number(x.qty)||0]));
 for(const [id,qty] of Object.entries(recipe.inputs))projected.set(id,Math.max(0,(projected.get(id)||0)-qty));
 for(const [id,qty] of [...projected])if(qty<=0)projected.delete(id);
 for(const output of outputs)projected.set(output.id,(projected.get(output.id)||0)+output.quantity);
 if(projected.size>inventoryCapacity(s))throw new Error('Free inventory slots before starting this production batch.');
 for(const [id,qty] of Object.entries(recipe.inputs)){const row=rows.find(x=>x.id===id);row.qty-=qty;}
 s.inventory.items=rows.filter(x=>Number(x.qty)>0);
 const batch={id:`production-${businessId}-${now}`,recipeId,output:outputs[0].id,quantity:outputs[0].quantity,outputs,startedAt:now,readyAt:now+recipe.seconds*1000,status:'running'};
 owned.productionBatches.push(batch);
 s.events?.unshift({at:now,text:`${definition.name} started ${recipe.name}. It will be ready in ${Math.ceil(recipe.seconds/60)} minutes.`});
 return `${recipe.name} started at ${definition.name}. Ready in ${Math.ceil(recipe.seconds/60)} minutes.`;
}
export function collectBusinessProduction(s,businessId,{now=Date.now()}={}){
 const {owned,definition}=ownedBusiness(s,businessId),rows=ensureInventory(s),ready=(owned.productionBatches||[]).filter(x=>x.status==='running'&&Number(x.readyAt)<=now);
 if(!ready.length)throw new Error('No production batches are ready to collect yet.');
 const outputsFor=batch=>Array.isArray(batch.outputs)&&batch.outputs.length?batch.outputs:[{id:batch.output,quantity:batch.quantity}];
 const projected=new Map(rows.filter(x=>Number(x.qty)>0).map(x=>[x.id,Number(x.qty)||0]));
 for(const batch of ready)for(const output of outputsFor(batch))projected.set(output.id,(projected.get(output.id)||0)+Number(output.quantity||1));
 if(projected.size>inventoryCapacity(s))throw new Error('Your inventory is full. Free unique-item slots before collecting production.');
 for(const batch of ready){for(const output of outputsFor(batch)){const row=rows.find(x=>x.id===output.id);if(row)row.qty=(Number(row.qty)||0)+Number(output.quantity||1);else rows.push({id:output.id,qty:Number(output.quantity)||1});}batch.status='collected';batch.collectedAt=now;}
 owned.productionBatches=owned.productionBatches.filter(x=>x.status!=='collected');
 const summary=ready.map(batch=>outputsFor(batch).map(output=>`${output.quantity} × ${itemById(output.id)?.name||output.id}`).join(' + ')).join('; ');
 s.events?.unshift({at:now,text:`${definition.name} production collected: ${summary}.`});
 return `Collected from ${definition.name}: ${summary}.`;
}
export function orderQuarryMaterials(s,materialId,quantity=1){
 const amount=Math.max(1,Math.min(25,Math.floor(Number(quantity)||1))),material=CONSTRUCTION_MATERIAL_ITEMS.find(x=>x.id===materialId);
 if(!material)throw new Error('Choose a material sold by the quarry.');
 const quarry=(s.businessAssets||[]).find(row=>{const def=BUSINESS_LISTINGS.find(x=>x.id===row.id);const asset=INDUSTRIAL_ASSETS.find(x=>x.id===def?.assetId);return !!asset&&/stoneQuarry|stoneCrusher|debrisCrusher/i.test(asset.file);});
 if(!quarry)throw new Error('Acquire a quarry or aggregate-processing business before ordering bulk materials.');
 const quarryEquipment=(quarry.equipment||[]).map(row=>INDUSTRIAL_ASSETS.find(asset=>asset.id===row.assetId));
 if(!quarryEquipment.some(asset=>asset&&/excavator|frontloader|wheelLoader/i.test(asset.file)))throw new Error('Quarry extraction requires an owned excavator or loader at the quarry.');
 if((Number(quarry.storageCapacity)||0)<amount)throw new Error('Install enough containers, covered storage or a warehouse at the quarry before staging this delivery.');
 const dumpTruck=(s.vehicles?.owned||[]).some(row=>{const def=VEHICLES.find(x=>x.id===row.id)||row,asset=ROAD_VEHICLE_ASSETS.find(x=>x.id===def.assetId);return /dump|tipper/i.test(`${def.name||''} ${asset?.file||''}`);});
 if(!dumpTruck)throw new Error('A dump truck is required to collect and deliver quarry materials.');
 const rows=ensureInventory(s),existing=rows.find(x=>x.id===materialId);
 if(!existing&&inventoryLoad(s)>=inventoryCapacity(s))throw new Error('Your inventory is full. Free a unique-item slot before ordering materials.');
 const total=material.price*amount+250;spend(s,total,`Quarry material delivery: ${material.name} × ${amount}`);
 if(existing)existing.qty=(Number(existing.qty)||0)+amount;else rows.push({id:materialId,qty:amount});
 s.events?.unshift({at:Date.now(),text:`Dump-truck delivery completed: ${amount} × ${material.name} from the owned quarry.`});
 return `Ordered ${amount} × ${material.name}. Dump-truck delivery completed; total cost $ ${total.toLocaleString('en-US')}.`;
}
