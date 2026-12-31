import {FORESTRY_AREAS,LUMBER_RECIPES} from '../content/catalogs/forestry.js';
import {awardXp} from './progression.js';
import {inventoryCapacity,inventoryLoad} from './inventory.js';
const ensure=s=>{s.forestry??={logsChopped:0,totalLogs:0,selectedArea:'pine-ridge',history:[]};s.forestry.history??=[];return s.forestry;};
const add=(s,id,n)=>{const row=s.inventory.items.find(x=>x.id===id);if(row)row.qty+=n;else s.inventory.items.push({id,qty:n});};
export function chopWood(s,areaId='pine-ridge',random=Math.random){
 const area=FORESTRY_AREAS.find(x=>x.id===areaId);if(!area)throw new Error('Select a valid forestry area.');
 if(s.player.progression.level<area.level)throw new Error(`Reach level ${area.level} to work this timber stand.`);
 if(s.player.stamina<area.staminaCost)throw new Error(`Chopping wood requires ${area.staminaCost} stamina.`);
 const yieldCount=area.yield[0]+Math.floor(Math.max(0,Math.min(.999999,Number(random())||0))*(area.yield[1]-area.yield[0]+1));
 if(inventoryLoad(s)+yieldCount>inventoryCapacity(s))throw new Error('Your carrying capacity is full. Make room before harvesting logs.');
 s.player.stamina-=area.staminaCost;add(s,'wood-logs',yieldCount);
 const f=ensure(s);f.logsChopped++;f.totalLogs+=yieldCount;f.selectedArea=areaId;f.lastChoppedAt=Date.now();f.history.unshift({at:f.lastChoppedAt,area:area.name,logs:yieldCount});f.history=f.history.slice(0,30);
 if(f.logsChopped%5===0)s.player.progression.manualLabor=(Number(s.player.progression.manualLabor)||1)+1;
 awardXp(s,2);return `Chopped timber at ${area.name}: +${yieldCount} logs.`;
}
export function millLumber(s,recipeId){
 const recipe=LUMBER_RECIPES.find(x=>x.id===recipeId);if(!recipe)throw new Error('Lumber recipe not found.');
 if(s.player.progression.level<recipe.level)throw new Error(`Reach level ${recipe.level} to use this lumber process.`);
 const row=s.inventory.items.find(x=>x.id===recipe.input);if((row?.qty||0)<recipe.inputQty)throw new Error(`You need ${recipe.inputQty} logs.`);
 const outputRow=s.inventory.items.find(x=>x.id===recipe.output);const loadAfter=inventoryLoad(s)-recipe.inputQty+(outputRow?0:recipe.outputQty);
 if(loadAfter>inventoryCapacity(s))throw new Error('Your carrying capacity is full. Free space before milling lumber.');
 row.qty-=recipe.inputQty;if(!row.qty)s.inventory.items=s.inventory.items.filter(x=>x.qty>0);add(s,recipe.output,recipe.outputQty);
 return `${recipe.name}: ${recipe.outputQty} finished plank(s) produced.`;
}
