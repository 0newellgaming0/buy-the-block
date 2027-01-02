import {FORESTRY_AREAS,LUMBER_MILL,LUMBER_MILL_TIERS,LUMBER_YIELD_BY_RANK} from '../content/catalogs/forestry.js';
import {FORESTRY_ASSETS,MACHINERY_ASSETS} from '../content/catalogs/uploaded-assets.js';
import {awardXp} from './progression.js';
import {inventoryCapacity,inventoryLoad} from './inventory.js';
import {spend} from './economy.js';
import {activeHomeBuffs} from './property.js';
const ensure=s=>{s.forestry??={logsChopped:0,totalLogs:0,selectedArea:'pine-ridge',history:[],level:1,xp:0,rank:1,rankName:'Woodland Rookie',skillPoints:0};s.forestry.history??=[];s.forestry.equipment??=[];s.forestry.level=Math.max(1,Number(s.forestry.level)||1);s.forestry.xp=Math.max(0,Number(s.forestry.xp)||0);s.forestry.rank=Math.max(1,Math.min(10,Number(s.forestry.rank)||1));s.forestry.skillPoints=Math.max(0,Number(s.forestry.skillPoints)||0);return s.forestry;};
const FORESTRY_WORK_EQUIPMENT=Object.freeze(MACHINERY_ASSETS.filter(asset=>asset.folder==='machinery'||asset.folder==='forestry-lumber'&&FORESTRY_ASSETS.some(x=>x.id===asset.id)&&!/sawmill/i.test(asset.file)));
const add=(s,id,n)=>{const row=s.inventory.items.find(x=>x.id===id);if(row)row.qty+=n;else s.inventory.items.push({id,qty:n});};
function yieldForRank(rank){return LUMBER_YIELD_BY_RANK[Math.max(0,Math.min(9,rank-1))]||LUMBER_YIELD_BY_RANK[0];}
export function chopWood(s,areaId='pine-ridge',random=Math.random){
 const area=FORESTRY_AREAS.find(x=>x.id===areaId);if(!area)throw new Error('Select a valid forestry area.');
 if(s.player.progression.level<area.level)throw new Error(`Reach player level ${area.level} to work this timber stand.`);
 const f=ensure(s);if(f.rank<area.rank)throw new Error(`Reach Forestry Rank ${area.rank} to work this timber stand.`);
 if(s.player.stamina<1)throw new Error('Chopping wood requires 1 stamina.');
 const baseYield=area.yield[0]+Math.floor(Math.max(0,Math.min(.999999,Number(random())||0))*(area.yield[1]-area.yield[0]+1));
 const ownedMachineFiles=(ensure(s).equipment||[]).map(row=>MACHINERY_ASSETS.find(asset=>asset.id===row.assetId)?.file||'');
 const machineBonus=ownedMachineFiles.reduce((bonus,file)=>bonus+(/fellerBuncher/i.test(file)?3:/albuttFrontloaderLogFork|wheelLoaderLogFork|wheelLoader435S|frontloader663R/i.test(file)?2:/sawmill/i.test(file)?2:/circularSaw|tableSaw/i.test(file)?1:0),0);
 const yieldCount=baseYield+machineBonus;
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
 f.lumberMill={owned:true,tier:1,progressSeconds:0,lastProcessedAt:Date.now(),purchasedAt:Date.now()};
 return 'Commercial lumber mill purchased at Tier 1. It will automatically process stored logs over time.';
}
export function upgradeLumberMill(s){
 const f=ensure(s),mill=f.lumberMill;
 if(!mill?.owned)throw new Error('Purchase a commercial lumber mill before upgrading it.');
 const currentTier=Math.max(1,Math.min(5,Number(mill.tier)||1)),next=LUMBER_MILL_TIERS.find(x=>x.tier===currentTier+1);
 if(!next)throw new Error('Your commercial lumber mill is already at maximum tier.');
 if((Number(s.player.progression.level)||1)<next.level)throw new Error(`Reach player level ${next.level} to upgrade this lumber mill.`);
 if(f.rank<next.rank)throw new Error(`Reach Forestry Rank ${next.rank} to upgrade this lumber mill.`);
 spend(s,next.price,`Commercial lumber mill Tier ${next.tier} upgrade`);
 mill.tier=next.tier;return `Commercial lumber mill upgraded to Tier ${next.tier}. Processing is faster and each log yields ${next.bonus} additional planks and boards.`;
}
export function buyForestryEquipment(s,assetId){
 const asset=FORESTRY_WORK_EQUIPMENT.find(x=>x.id===assetId);
 if(!asset||!['forestry-lumber','machinery'].includes(asset.folder)||asset.folder==='forestry-lumber'&&(!FORESTRY_ASSETS.some(x=>x.id===assetId)||/sawmill/i.test(asset.file)))throw new Error('Choose a forestry machine from the Items Market catalog.');
 const f=ensure(s);if(f.equipment.some(x=>x.assetId===assetId))throw new Error('You already own this forestry machine.');
 const price=/fellerBuncher/i.test(asset.file)?14500:/frontloader|wheelLoader/i.test(asset.file)?5200:/tableSaw/i.test(asset.file)?1450:/circularSaw/i.test(asset.file)?950:Math.max(850,Math.round(1800+(asset.file.length%9)*275));
 spend(s,price,`Work equipment: ${asset.name}`);f.equipment.push({assetId,ownedAt:Date.now()});
 s.events?.unshift({at:Date.now(),text:`Purchased work equipment: ${asset.name}. It is now available for its supported work activities.`});
 return `${asset.name} purchased as work equipment.`;
}
function siteEquipmentProfile(s,areaId){
 const rows=ensure(s).equipment||[];
 const owned=rows.map(row=>FORESTRY_ASSETS.find(asset=>asset.id===row.assetId)).filter(Boolean);
 const has=pattern=>owned.some(asset=>pattern.test(asset.file));
 const sawmill=has(/^store_sawmill(?:AS|US)\.png$/i),tableSaw=has(/tableSaw|circularSaw/i),handSaw=has(/handSaw/i),loader=has(/frontloader|wheelLoader|logFork/i),storage=(ensure(s).siteAssets?.[areaId]||[]).some(row=>/woodBarrel|woodBox|woodenCrate|smallWoodDeposit|sawmillContainer|firewoodShed/i.test(FORESTRY_ASSETS.find(asset=>asset.id===row.assetId)?.file||''));
 return {sawmill,tableSaw,handSaw,loader,storage,rateMultiplier:(sawmill?1.35:1)*(tableSaw?1.2:1)*(handSaw?1.08:1),outputBonus:(tableSaw?1:0)+(sawmill?1:0),storageBonus:storage?20:0,handlingBonus:loader?1:0};
}
export function processLumber(s,now=Date.now()){
 const f=ensure(s),homePlaner=Number(activeHomeBuffs(s).woodPlaner)||0;
 const areaId=f.selectedArea||'pine-ridge',equipment=siteEquipmentProfile(s,areaId);
 const ownedMill=!!f.lumberMill?.owned,millTier=ownedMill?(LUMBER_MILL_TIERS.find(x=>x.tier===Math.max(1,Math.min(5,Number(f.lumberMill.tier)||1)))||LUMBER_MILL_TIERS[0]):null;
 const baseSeconds=ownedMill?millTier.secondsPerLog:(homePlaner||equipment.handSaw||equipment.tableSaw||equipment.sawmill?1800:0);
 const secondsPerLog=baseSeconds?Math.max(180,Math.floor(baseSeconds/equipment.rateMultiplier)):0;
 const millBonus=(millTier?.bonus||0)+equipment.outputBonus;
 if(!secondsPerLog)return {processed:0,progressSeconds:0,secondsPerLog:0};
 const last=Number(f.lumberMill?.lastProcessedAt)||now,elapsed=Math.max(0,Math.min(86400000,now-last));
 f.lumberMill??={owned:false,progressSeconds:0,lastProcessedAt:now};
 f.lumberMill.lastProcessedAt=now;
 const row=s.inventory.items.find(x=>x.id==='wood-logs'&&x.qty>0);
 if(!row)return {processed:0,progressSeconds:Math.max(0,Number(f.lumberMill.progressSeconds)||0),secondsPerLog};
 f.lumberMill.progressSeconds=Math.max(0,Number(f.lumberMill.progressSeconds)||0)+elapsed/1000;
 let processed=0;const rate=secondsPerLog;
 while(row.qty>0&&f.lumberMill.progressSeconds>=rate){
  const baseOutput=yieldForRank(f.rank),output={planks:baseOutput.planks+millBonus,boards:baseOutput.boards+millBonus+equipment.handlingBonus,firewood:1},newTypes=['wood-planks','wood-boards','firewood'].filter(id=>!s.inventory.items.some(x=>x.id===id&&x.qty>0));
  if(inventoryLoad(s)+newTypes.length>inventoryCapacity(s)){f.lumberMill.progressSeconds=rate;break;}
  row.qty--;add(s,'wood-planks',output.planks);add(s,'wood-boards',output.boards);add(s,'firewood',output.firewood);
  f.lumberMill.progressSeconds-=rate;processed++;
 }
 s.inventory.items=s.inventory.items.filter(x=>Number(x.qty)>0);
 if(processed){awardXp(s,processed*3);f.logsMilled=(Number(f.logsMilled)||0)+processed;const baseOutput=yieldForRank(f.rank);f.planksProduced=(Number(f.planksProduced)||0)+processed*(baseOutput.planks+millBonus);f.boardsProduced=(Number(f.boardsProduced)||0)+processed*(baseOutput.boards+millBonus+equipment.handlingBonus);f.firewoodProduced=(Number(f.firewoodProduced)||0)+processed;}
 return {processed,progressSeconds:f.lumberMill.progressSeconds,secondsPerLog,equipment};
}
