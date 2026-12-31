import {FORESTRY_AREAS,LUMBER_MILL,LUMBER_YIELD_BY_RANK} from '../content/catalogs/forestry.js';
import {awardXp} from './progression.js';
import {inventoryCapacity,inventoryLoad} from './inventory.js';
import {spend} from './economy.js';
import {activeHomeBuffs} from './property.js';
const ensure=s=>{s.forestry??={logsChopped:0,totalLogs:0,selectedArea:'pine-ridge',history:[],level:1,xp:0,rank:1,rankName:'Woodland Rookie',skillPoints:0};s.forestry.history??=[];s.forestry.level=Math.max(1,Number(s.forestry.level)||1);s.forestry.xp=Math.max(0,Number(s.forestry.xp)||0);s.forestry.rank=Math.max(1,Math.min(10,Number(s.forestry.rank)||1));s.forestry.skillPoints=Math.max(0,Number(s.forestry.skillPoints)||0);return s.forestry;};
const add=(s,id,n)=>{const row=s.inventory.items.find(x=>x.id===id);if(row)row.qty+=n;else s.inventory.items.push({id,qty:n});};
function yieldForRank(rank){return LUMBER_YIELD_BY_RANK[Math.max(0,Math.min(9,rank-1))]||LUMBER_YIELD_BY_RANK[0];}
export function chopWood(s,areaId='pine-ridge',random=Math.random){
 const area=FORESTRY_AREAS.find(x=>x.id===areaId);if(!area)throw new Error('Select a valid forestry area.');
 if(s.player.progression.level<area.level)throw new Error(`Reach player level ${area.level} to work this timber stand.`);
 const f=ensure(s);if(f.rank<area.rank)throw new Error(`Reach Forestry Rank ${area.rank} to work this timber stand.`);
 if(s.player.stamina<1)throw new Error('Chopping wood requires 1 stamina.');
 const yieldCount=area.yield[0]+Math.floor(Math.max(0,Math.min(.999999,Number(random())||0))*(area.yield[1]-area.yield[0]+1));
 const hasLogs=s.inventory.items.some(x=>x.id==='wood-logs'&&x.qty>0);
 if(!hasLogs&&inventoryLoad(s)>=inventoryCapacity(s))throw new Error('Your carrying capacity is full. Make room before harvesting logs.');
 s.player.stamina-=1;add(s,'wood-logs',yieldCount);
 f.logsChopped++;f.totalLogs+=yieldCount;f.xp+=yieldCount*10;while(f.xp>=f.level*50){f.xp-=f.level*50;f.level++;f.skillPoints++;}
 const rank=Math.min(10,1+Math.floor((f.level-1)/3));if(rank>f.rank){f.rank=rank;f.rankName=['Woodland Rookie','Trail Cutter','Timber Hand','Forestry Specialist','Senior Sawyer','Woodland Foreman','Timber Ranger','Master Sawyer','Forest Steward','Lumbermaster'][rank-1];f.rankPromotedAt=Date.now();}
 f.selectedArea=areaId;f.lastChoppedAt=Date.now();f.history.unshift({at:f.lastChoppedAt,area:area.name,logs:yieldCount});f.history=f.history.slice(0,30);
 if(f.logsChopped%5===0)s.player.progression.manualLabor=(Number(s.player.progression.manualLabor)||1)+1;
 awardXp(s,2);return `Chopped timber at ${area.name}: +${yieldCount} logs (1 stamina).`;
}
export function buyLumberMill(s){
 const f=ensure(s);if(f.lumberMill?.owned)throw new Error('You already own a commercial lumber mill.');
 if((Number(s.player.progression.level)||1)<LUMBER_MILL.level)throw new Error(`Reach player level ${LUMBER_MILL.level} to purchase a commercial lumber mill.`);
 if(f.rank<LUMBER_MILL.rank)throw new Error(`Reach Forestry Rank ${LUMBER_MILL.rank} to purchase a commercial lumber mill.`);
 spend(s,LUMBER_MILL.price,'Commercial lumber mill purchase');
 f.lumberMill={owned:true,progressSeconds:0,lastProcessedAt:Date.now(),purchasedAt:Date.now()};
 return 'Commercial lumber mill purchased. It will automatically process stored logs over time.';
}
export function processLumber(s,now=Date.now()){
 const f=ensure(s),homePlaner=Number(activeHomeBuffs(s).woodPlaner)||0;
 const ownedMill=!!f.lumberMill?.owned,secondsPerLog=ownedMill?LUMBER_MILL.secondsPerLog:(homePlaner?1800:0);
 if(!secondsPerLog)return {processed:0,progressSeconds:0,secondsPerLog:0};
 const row=s.inventory.items.find(x=>x.id==='wood-logs'&&x.qty>0);
 if(!row)return {processed:0,progressSeconds:Math.max(0,Number(f.lumberMill?.progressSeconds)||0),secondsPerLog};
 const last=Number(f.lumberMill?.lastProcessedAt)||now,elapsed=Math.max(0,Math.min(86400000,now-last));
 f.lumberMill??={owned:false,progressSeconds:0,lastProcessedAt:now};
 f.lumberMill.lastProcessedAt=now;
 f.lumberMill.progressSeconds=Math.max(0,Number(f.lumberMill.progressSeconds)||0)+elapsed/1000;
 let processed=0;const rate=secondsPerLog;
 while(row.qty>0&&f.lumberMill.progressSeconds>=rate){
  const output=yieldForRank(f.rank),newTypes=['wood-planks','wood-boards'].filter(id=>!s.inventory.items.some(x=>x.id===id&&x.qty>0));
  if(inventoryLoad(s)+newTypes.length>inventoryCapacity(s)){f.lumberMill.progressSeconds=rate;break;}
  row.qty--;add(s,'wood-planks',output.planks);add(s,'wood-boards',output.boards);
  f.lumberMill.progressSeconds-=rate;processed++;
 }
 s.inventory.items=s.inventory.items.filter(x=>Number(x.qty)>0);
 if(processed){awardXp(s,processed*3);f.logsMilled=(Number(f.logsMilled)||0)+processed;const out=yieldForRank(f.rank);f.planksProduced=(Number(f.planksProduced)||0)+processed*out.planks;f.boardsProduced=(Number(f.boardsProduced)||0)+processed*out.boards;}
 return {processed,progressSeconds:f.lumberMill.progressSeconds,secondsPerLog};
}
