export const FS25_COMPANION_EXPORT_SCHEMA='buy-the-block.fs25-companion-export';
export const FS25_COMPANION_LINK_SCHEMA='buy-the-block.fs25-companion-link';
const finiteNonNegative=value=>{const n=Number(value);return Number.isFinite(n)?Math.max(0,n):0;};
const cleanText=value=>typeof value==='string'?value.trim():'';
const belongsToFarm=(row,farmId)=>row?.farmId==null||String(row.farmId)===String(farmId);
export function validateFS25CompanionExport(payload){
 if(!payload||typeof payload!=='object'||Array.isArray(payload))throw new Error('Choose a valid FS25 Companion export file.');
 if(payload.schema!==FS25_COMPANION_EXPORT_SCHEMA||Number(payload.schemaVersion)!==1)throw new Error('This file is not a supported FS25 Companion export. Open the save in FS25 Companion and export the selected farm again.');
 if(!payload.farm||!Number.isFinite(Number(payload.farm.farmId)))throw new Error('The FS25 Companion export does not contain a valid selected farm.');
 if(!Array.isArray(payload.farmland)||!Array.isArray(payload.productions)||!Array.isArray(payload.storage)||!Array.isArray(payload.fields))throw new Error('The FS25 Companion export is missing one or more required farm-data collections.');
 return payload;
}
export function importFS25CompanionExport(state,payload,{now=Date.now()}={}){
 const source=validateFS25CompanionExport(payload),farm=source.farm,farmId=String(farm.farmId);
 const snapshot={
  schema:FS25_COMPANION_EXPORT_SCHEMA,schemaVersion:1,sourceApp:'FS25 Companion',sourceVersion:cleanText(source.sourceVersion)||null,
  importedAt:new Date(now).toISOString(),exportedAt:source.exportedAt||null,
  savegame:{slot:Number(source.savegame?.slot)||null,displayName:cleanText(source.savegame?.displayName)||null,savegameVersion:cleanText(source.savegame?.savegameVersion)||null,mapId:cleanText(source.savegame?.mapId)||null,mapTitle:cleanText(source.savegame?.mapTitle)||null,playTimeHours:finiteNonNegative(source.savegame?.playTimeHours)},
  farm:{farmId:Number(farm.farmId),name:cleanText(farm.name)||'Imported FS25 farm',money:finiteNonNegative(farm.money),loan:finiteNonNegative(farm.loan),color:cleanText(farm.color)||null},
  farmland:source.farmland.filter(row=>belongsToFarm(row,farmId)).map(row=>({id:Number(row.id)||0,farmId:Number(row.farmId)||Number(farm.farmId),name:cleanText(row.name)||null,hectares:row.hectares==null?null:finiteNonNegative(row.hectares),purchasePrice:row.purchasePrice==null?null:finiteNonNegative(row.purchasePrice),ownershipVerified:row.farmId!=null&&String(row.farmId)===farmId})),
  productions:source.productions.filter(row=>row.ownerFarmId==null||String(row.ownerFarmId)===farmId).map(row=>({placeable:cleanText(row.placeable),productionId:cleanText(row.productionId)||null,status:cleanText(row.status)||null,ownerFarmId:row.ownerFarmId==null?null:String(row.ownerFarmId),ownershipVerified:row.ownerFarmId!=null&&String(row.ownerFarmId)===farmId})),
  storage:source.storage.filter(row=>belongsToFarm(row,farmId)).map(row=>({placeable:cleanText(row.placeable),fillType:cleanText(row.fillType)||null,fillLevel:finiteNonNegative(row.fillLevel),farmId:row.farmId==null?null:String(row.farmId),ownershipVerified:row.farmId!=null&&String(row.farmId)===farmId})),
  fields:source.fields.map(row=>({id:Number(row.id)||0,fruitType:cleanText(row.fruitType)||null,growthState:cleanText(row.growthState)||null,weedState:cleanText(row.weedState)||null,limeLevel:cleanText(row.limeLevel)||null,plowLevel:cleanText(row.plowLevel)||null,ownershipVerified:false})),
  integrationBoundary:{vehiclesImported:false,implementsImported:false,placeablesLinked:false,fs25SaveWritten:false}
 };
 state.fs25Companion=snapshot;
 return {farmName:snapshot.farm.name,mapTitle:snapshot.savegame.mapTitle,farmland:snapshot.farmland.length,productions:snapshot.productions.length,storage:snapshot.storage.length,fields:snapshot.fields.length};
}
export function exportBuyTheBlockCompanionLink(state,{now=Date.now()}={}){
 const p=state.player||{},progress=p.progression||{},fs25=state.fs25Companion||null;
 return {schema:FS25_COMPANION_LINK_SCHEMA,schemaVersion:1,sourceApp:'BUY THE BLOCK',sourceVersion:'1.2.71',exportedAt:new Date(now).toISOString(),
  player:{name:cleanText(p.name),level:Math.max(1,Math.floor(Number(progress.level)||1)),xp:finiteNonNegative(progress.xp),streetRep:finiteNonNegative(progress.streetRep),cash:finiteNonNegative(p.cash),bank:finiteNonNegative(p.bank)},
  career:{missionsCompleted:Math.max(0,Math.floor(Number(state.missions?.totalCompleted)||0)),businessesOwned:(state.businessAssets||[]).map(row=>({id:row.id,condition:finiteNonNegative(row.condition),efficiency:finiteNonNegative(row.efficiency)}))},
  linkedFS25Farm:fs25?{farm:{...fs25.farm},savegame:{...fs25.savegame},farmland:fs25.farmland.map(row=>({...row})),productions:fs25.productions.map(row=>({...row})),storage:fs25.storage.map(row=>({...row})),fields:fs25.fields.map(row=>({...row}))}:null,
  boundaries:{writesToFS25Save:false,vehicleLinking:false,implementLinking:false,vehicleOrImplementOwnershipTransferred:false}
 };
}
