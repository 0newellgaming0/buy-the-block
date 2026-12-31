import {FORESTRY_AREAS,LUMBER_RECIPES} from '../content/catalogs/forestry.js';
import {awardXp} from './progression.js';
import {inventoryCapacity,inventoryLoad} from './inventory.js';
const ensure=s=>{s.forestry??={logsChopped:0,totalLogs:0,selectedArea:'pine-ridge',history:[],level:1,xp:0,rank:1,rankName:'Woodland Rookie',skillPoints:0};s.forestry.history??=[];s.forestry.level=Math.max(1,Number(s.forestry.level)||1);s.forestry.xp=Math.max(0,Number(s.forestry.xp)||0);s.forestry.rank=Math.max(1,Number(s.forestry.rank)||1);s.forestry.skillPoints=Math.max(0,Number(s.forestry.skillPoints)||0);return s.forestry;};
const add=(s,id,n)=>{const row=s.inventory.items.find(x=>x.id===id);if(row)row.qty+=n;else s.inventory.items.push({id,qty:n});};
export function chopWood(s,areaId='pine-ridge',random=Math.random){
 const area=FORESTRY_AREAS.find(x=>x.id===areaId);if(!area)throw new Error('Select a valid forestry area.');
 if(s.player.progression.level<area.level)throw new Error(`Reach player level ${area.level} to work this timber stand.`);const f=ensure(s);if(f.rank<area.rank)throw new Error(`Reach Forestry Rank ${area.rank} to work this timber stand.`);
 if(s.player.stamina<area.staminaCost)throw new Error(`Chopping wood requires ${area.staminaCost} stamina.`);
 const yieldCount=area.yield[0]+Math.floor(Math.max(0,Math.min(.999999,Number(random())||0))*(area.yield[1]-area.yield[0]+1));
 if(inventoryLoad(s)+yieldCount>inventoryCapacity(s))throw new Error('Your carrying capacity is full. Make room before harvesting logs.');
 s.player.stamina-=area.staminaCost;add(s,'wood-logs',yieldCount);
 f.logsChopped++;f.totalLogs+=yieldCount;f.xp+=yieldCount*10;while(f.xp>=f.level*50){f.xp-=f.level*50;f.level++;f.skillPoints++;}const rank=Math.min(10,1+Math.floor((f.level-1)/3));if(rank>f.rank){f.rank=rank;f.rankName=['Woodland Rookie','Trail Cutter','Timber Hand','Forestry Specialist','Senior Sawyer','Woodland Foreman','Timber Ranger','Master Sawyer','Forest Steward','Lumbermaster'][rank-1];f.rankPromotedAt=Date.now();}f.selectedArea=areaId;f.lastChoppedAt=Date.now();f.history.unshift({at:f.lastChoppedAt,area:area.name,logs:yieldCount});f.history=f.history.slice(0,30);
 if(f.logsChopped%5===0)s.player.progression.manualLabor=(Number(s.player.progression.manualLabor)||1)+1;
 awardXp(s,2);return `Chopped timber at ${area.name}: +${yieldCount} logs.`;
}
export function millLumber(s,recipeId,random=Math.random){
 const recipe=LUMBER_RECIPES.find(x=>x.id===recipeId);if(!recipe)throw new Error('Lumber recipe not found.');
 if(s.player.progression.level<recipe.level)throw new Error(`Reach player level ${recipe.level} to use this lumber process.`);
 const f=ensure(s);if(f.rank<recipe.rank)throw new Error(`Reach Forestry Rank ${recipe.rank} to use this lumber process.`);
 const row=s.inventory.items.find(x=>x.id===recipe.input);if((row?.qty||0)<recipe.inputQty)throw new Error(`You need ${recipe.inputQty} log(s).`);
 const outputs=recipe.outputs.map(x=>({...x,qty:x.min+Math.floor(Math.max(0,Math.min(.999999,Number(random())||0))*(x.max-x.min+1))}));
 const outputLoad=outputs.reduce((n,x)=>n+x.qty,0),loadAfter=inventoryLoad(s)-recipe.inputQty+outputLoad;
 if(loadAfter>inventoryCapacity(s))throw new Error('Your carrying capacity is full. Free space before milling lumber.');
 row.qty-=recipe.inputQty;if(!row.qty)s.inventory.items=s.inventory.items.filter(x=>x.qty>0);
 for(const output of outputs)add(s,output.id,output.qty);awardXp(s,3);
 f.logsMilled=(Number(f.logsMilled)||0)+recipe.inputQty;f.planksProduced=(Number(f.planksProduced)||0)+outputs.find(x=>x.id==='wood-planks').qty;f.boardsProduced=(Number(f.boardsProduced)||0)+outputs.find(x=>x.id==='wood-boards').qty;
 return `${recipe.name}: ${recipe.inputQty} log milled into ${outputs.map(x=>`${x.qty} ${x.id==='wood-planks'?'planks':'boards'}`).join(' and ')}.`;
}
