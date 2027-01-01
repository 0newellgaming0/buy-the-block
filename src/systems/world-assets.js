import {WORLD_ASSET_CATALOG,CITY_PROP_ASSETS,COMMERCIAL_PROP_ASSETS,FORESTRY_ASSETS,INDUSTRIAL_ASSETS,TOOL_FURNITURE_ASSETS,CONSTRUCTION_MATERIAL_ITEMS} from '../content/catalogs/uploaded-assets.js';
import {CITY_NEIGHBORHOODS} from '../content/catalogs/locations.js';
import {FORESTRY_AREAS} from '../content/catalogs/forestry.js';
import {BUSINESS_LISTINGS} from '../content/catalogs/businesses.js';
import {spend} from './economy.js';

const byId=new Map(WORLD_ASSET_CATALOG.map(asset=>[asset.id,asset]));
const cityLocation=value=>CITY_NEIGHBORHOODS.find(x=>x.id===value||x.name.toLowerCase()===String(value||'').toLowerCase()||x.districtId===value);
const ensureWorld=s=>{s.worldAssets??={placements:[],history:[]};s.worldAssets.placements??=[];s.worldAssets.history??=[];return s.worldAssets;};
const ensureForestry=s=>{s.forestry??={selectedArea:FORESTRY_AREAS[0]?.id||'pine-ridge'};s.forestry.siteAssets??={};return s.forestry;};
const industrialEquipmentRole=file=>/crane|steelDropDeck|excavator|fork|loader/i.test(file)?'handling':/cementMixer|debrisCrusher|stoneCrusher|stoneQuarry|cementFactory|ironFactory|refinery|oilPlant/i.test(file)?'processing':/powerDistributor|electricBox|electricConnection|electricalOutside|electricityHouse|waterPump|waterTank/i.test(file)?'utilities':/warehouse|container|coveredStorage|metalShelves|storageEarthworks|cageContainer|containerPallet|waterBarrelRack|scrapPallet|brickStack|concreteBlocksPile|constructionMaterial/i.test(file)?'storage':'site-fixture';
const commercialFixtureProfile=file=>/sign/i.test(file)?{role:'signage',efficiency:1}:/atm|bank/i.test(file)?{role:'financial-service',efficiency:2}:/arcade/i.test(file)?{role:'entertainment',efficiency:3}:/gasstationTank/i.test(file)?{role:'fuel-storage',efficiency:2}:/foodPantry/i.test(file)?{role:'food-storage',efficiency:2}:/shopBarberSet/i.test(file)?{role:'service-equipment',efficiency:2}:/garage|sawMillGarage|opentwoslot/i.test(file)?{role:'workspace',efficiency:2}:{role:'site-fixture',efficiency:0};

const placementCost=asset=>asset.folder==='commercial-property-business-locations'?350:asset.folder==='city-neighborhood-props'?(/playground|basketball|football|weightBench/i.test(asset.file)?650:/busStation|busStop|billboard|observationTower|watchtower|waterTower/i.test(asset.file)?900:250):asset.folder==='industrial-construction'?(/factory|quarry|refinery|crusher|crane|excavator/i.test(asset.file)?4500:850):asset.folder==='tools-furniture-auto-parts'?(/carJack|airPump|carpentryTable/i.test(asset.file)?180:65):0;

export {WORLD_ASSET_CATALOG,CITY_PROP_ASSETS,COMMERCIAL_PROP_ASSETS,FORESTRY_ASSETS,INDUSTRIAL_ASSETS,TOOL_FURNITURE_ASSETS};
export function getWorldAsset(assetId){return byId.get(assetId)||null;}
export function getWorldAssetPlacements(s,locationId=null){const rows=s.worldAssets?.placements||[];return locationId?rows.filter(x=>x.locationId===locationId):rows.slice();}
export function getWorldAssetCost(assetId){const asset=getWorldAsset(assetId);return asset?placementCost(asset):null;}

export function placeWorldAsset(s,assetId,targetId=null){
 const asset=getWorldAsset(assetId);if(!asset)throw new Error('World asset not found.');
 if(asset.folder==='city-neighborhood-props'){
  const location=cityLocation(targetId||s.player?.district);if(!location)throw new Error('Choose a valid city neighborhood before placing this prop.');
  const state=ensureWorld(s);if(state.placements.some(x=>x.assetId===assetId&&x.locationId===location.name))throw new Error('This prop is already installed in that neighborhood.');
  const cost=placementCost(asset);spend(s,cost,`Neighborhood improvement: ${asset.name}`);
  const row={id:`placement-${asset.id}-${state.placements.length+1}`,assetId,locationId:location.name,installedAt:Date.now(),cost};
  state.placements.push(row);state.history.unshift({at:row.installedAt,action:'placed',assetId,locationId:location.name});
  if(s.community)s.community.condition=Math.min(100,(Number(s.community.condition)||0)+1);
  if(Array.isArray(s.events))s.events.unshift({at:row.installedAt,text:`${asset.name} installed in ${location.name}.`});
  return `${asset.name} installed in ${location.name}.`;
 }
 if(asset.folder==='forestry-lumber'){
  if(asset.placement==='non-placeable-natural-feature')throw new Error('This is a natural forestry feature or loose site prop. It is not installable equipment or a business function.');
  const f=ensureForestry(s),areaId=targetId||f.selectedArea||FORESTRY_AREAS[0]?.id;
  if(!FORESTRY_AREAS.some(x=>x.id===areaId))throw new Error('Choose a valid forestry site for this asset.');
  const rows=f.siteAssets[areaId]??(f.siteAssets[areaId]=[]);
  if(rows.some(x=>x.assetId===assetId))throw new Error('This forestry asset is already installed at that site.');
  rows.push({assetId,installedAt:Date.now()});return `${asset.name} added to ${FORESTRY_AREAS.find(x=>x.id===areaId).name}.`;
 }
 if(asset.folder==='commercial-property-business-locations'){
  const owned=(s.businessAssets||[]).find(x=>x.id===(targetId||''));
  if(!owned)throw new Error('Acquire a business before installing its storefront signage or fixtures.');
  owned.installedAssets??=[];if(owned.installedAssets.some(x=>x.assetId===assetId))throw new Error('This commercial fixture is already installed at that business.');
  const cost=placementCost(asset);spend(s,cost,`Business fixture: ${asset.name}`);
  const profile=commercialFixtureProfile(asset.file),installed={assetId,installedAt:Date.now(),role:profile.role,efficiencyBonus:profile.efficiency};
  owned.installedAssets.push(installed);
  if(profile.efficiency){owned.fixtureStats??={};owned.fixtureStats[profile.role]=(Number(owned.fixtureStats[profile.role])||0)+1;owned.efficiency=Math.min(100,(Number(owned.efficiency)||0)+profile.efficiency);}
  return profile.efficiency?`${asset.name} installed as ${profile.role}. ${owned.efficiency}% operating efficiency.`:`${asset.name} installed at the business.`;
 }
 if(asset.folder==='industrial-construction'){
  if(CONSTRUCTION_MATERIAL_ITEMS.some(item=>item.assetId===assetId))throw new Error('This is a construction supply bundle. Purchase it from the marketplace and use it as an inventory material, not fixed equipment.');
  const owned=(s.businessAssets||[]).find(x=>x.id===(targetId||'')&&BUSINESS_LISTINGS.some(d=>d.id===x.id&&d.category==='Industrial & logistics'));
  if(!owned)throw new Error('Acquire an industrial facility before installing industrial equipment.');
  owned.installedAssets??=[];if(owned.installedAssets.some(x=>x.assetId===assetId))throw new Error('This asset is already installed at that facility.');
  const cost=placementCost(asset);spend(s,cost,`Industrial equipment: ${asset.name}`);
  const installed={assetId,installedAt:Date.now(),role:industrialEquipmentRole(asset.file)};
  owned.installedAssets.push(installed);
  if(installed.role!=='site-fixture'){
   owned.equipmentStats??={};
   owned.equipmentStats[installed.role]=(Number(owned.equipmentStats[installed.role])||0)+1;
   owned.efficiency=Math.min(100,(Number(owned.efficiency)||0)+({processing:3,handling:2,utilities:2,storage:1}[installed.role]||1));
  }
  return installed.role==='site-fixture'?`${asset.name} installed at the industrial facility.`:`${asset.name} installed as ${installed.role} equipment. ${owned.efficiency}% operating efficiency.`;
 }
 if(asset.folder==='tools-furniture-auto-parts'){
  const home=(s.housing?.properties||[]).find(x=>x.id===(targetId||s.housing?.currentHomeId)&&x.owner==='player');
  if(!home)throw new Error('Own a residence before installing this workshop or furniture asset.');
  home.installedAssets??=[];if(home.installedAssets.some(x=>x.assetId===assetId))throw new Error('This asset is already installed at this property.');
  const cost=placementCost(asset);spend(s,cost,`Property fixture: ${asset.name}`);
  home.installedAssets.push({assetId,installedAt:Date.now()});return `${asset.name} installed at ${home.name}.`;
 }
 throw new Error('This asset cannot be placed in the current gameplay system.');
}

export function removeWorldAsset(s,placementId){
 const [assetId,targetId]=String(placementId||'').split(':');
 const world=ensureWorld(s),index=world.placements.findIndex(x=>x.id===placementId);
 if(index>=0){const [row]=world.placements.splice(index,1);world.history.unshift({at:Date.now(),action:'removed',assetId:row.assetId,locationId:row.locationId});return `${getWorldAsset(row.assetId)?.name||'World prop'} removed from ${row.locationId}.`;}
 const f=ensureForestry(s);
 for(const [areaId,rows] of Object.entries(f.siteAssets)){if(targetId&&areaId!==targetId)continue;const i=rows.findIndex(x=>x.id===placementId||x.assetId===assetId);if(i>=0){const [row]=rows.splice(i,1);return `${getWorldAsset(row.assetId)?.name||'Forestry asset'} removed from ${areaId}.`;}}
 for(const business of s.businessAssets||[]){
  if(targetId&&business.id!==targetId)continue;
  const rows=business.installedAssets||[],i=rows.findIndex(x=>x.id===placementId||x.assetId===assetId);
  if(i>=0){const [row]=rows.splice(i,1),asset=getWorldAsset(row.assetId);if(asset?.folder==='industrial-construction'){const role=row.role||industrialEquipmentRole(asset.file),loss={processing:3,handling:2,utilities:2,storage:1}[role]||0;if(role!=='site-fixture'){business.equipmentStats??={};business.equipmentStats[role]=Math.max(0,(Number(business.equipmentStats[role])||1)-1);business.efficiency=Math.max(0,(Number(business.efficiency)||0)-loss);}}else if(asset?.folder==='commercial-property-business-locations'){const profile=commercialFixtureProfile(asset.file),loss=Number(row.efficiencyBonus??profile.efficiency)||0;if(loss){business.fixtureStats??={};business.fixtureStats[profile.role]=Math.max(0,(Number(business.fixtureStats[profile.role])||1)-1);business.efficiency=Math.max(0,(Number(business.efficiency)||0)-loss);}}return `${asset?.name||'Industrial asset'} removed from the facility.`;}
 }
 for(const home of s.housing?.properties||[]){
  if(targetId&&home.id!==targetId)continue;
  const rows=home.installedAssets||[],i=rows.findIndex(x=>x.id===placementId||x.assetId===assetId);
  if(i>=0){const [row]=rows.splice(i,1);return `${getWorldAsset(row.assetId)?.name||'Property fixture'} removed from ${home.name}.`;}
 }
 throw new Error('Installed world asset not found.');
}

export function interactWorldAsset(s,placementId){
 const [assetId,targetId]=String(placementId||'').split(':');
 const placement=getWorldAssetPlacements(s).find(x=>x.id===placementId);
 if(placement){
  const asset=getWorldAsset(placement.assetId);if(!asset)throw new Error('The installed asset definition is unavailable.');
  if(/basketball|football|weightBench|playground/i.test(asset.file)){
   if((Number(s.player?.energy)||0)<5)throw new Error('You need 5 energy to use this recreation equipment.');
   s.player.energy=Math.max(0,s.player.energy-5);s.player.gymExperience=(Number(s.player.gymExperience)||0)+2;
   if(s.events)s.events.unshift({at:Date.now(),text:`You used the ${asset.name} in ${placement.locationId} for community recreation.`});
   return `Community workout completed at the ${asset.name}. +2 Gym XP · −5 Energy.`;
  }
  if(s.events)s.events.unshift({at:Date.now(),text:`You visited the ${asset.name} in ${placement.locationId}.`});
  return `You visited the ${asset.name} in ${placement.locationId}.`;
 }
 for(const home of s.housing?.properties||[]){
  if(targetId&&home.id!==targetId)continue;
  const installed=(home.installedAssets||[]).find(row=>row.id===placementId||row.assetId===assetId);
  if(!installed)continue;
  const asset=getWorldAsset(installed.assetId);if(!asset)throw new Error('The installed property asset definition is unavailable.');
  const vehicle=(s.vehicles?.owned||[]).find(row=>row.id===s.vehicles?.active);
  if(/airPump/i.test(asset.file)){
   if(!vehicle)throw new Error('Own and select a vehicle before using the installed air pump.');
   const restored=Math.min(50,100-(Number(vehicle.fuel)||0));
   if(restored<=0)throw new Error('The selected vehicle already has a full tank.');
   spend(s,15,'Home air-pump service');vehicle.fuel=(Number(vehicle.fuel)||0)+restored;
   return `${asset.name} refueled the selected vehicle by ${restored}%.`;
  }
  if(/carJack/i.test(asset.file)){
   if(!vehicle)throw new Error('Own and select a vehicle before using the installed floor jack.');
   const restored=Math.min(35,100-(Number(vehicle.condition)||0));
   if(restored<=0)throw new Error('The selected vehicle is already in perfect condition.');
   spend(s,35,'Home floor-jack vehicle repair');vehicle.condition=(Number(vehicle.condition)||0)+restored;
   return `${asset.name} repaired the selected vehicle by ${restored}%.`;
  }
  return `${asset.name} is installed at ${home.name}. This fixture has no direct-use action.`;
 }
 throw new Error('Installed world asset not found.');
 if(/basketball|football|weightBench|playground/i.test(asset.file)){
  if((Number(s.player?.energy)||0)<5)throw new Error('You need 5 energy to use this recreation equipment.');
  s.player.energy=Math.max(0,s.player.energy-5);s.player.gymExperience=(Number(s.player.gymExperience)||0)+2;
  if(s.events)s.events.unshift({at:Date.now(),text:`You used the ${asset.name} in ${placement.locationId} for community recreation.`});
  return `Community workout completed at the ${asset.name}. +2 Gym XP · −5 Energy.`;
 }
 if(s.events)s.events.unshift({at:Date.now(),text:`You visited the ${asset.name} in ${placement.locationId}.`});
 return `You visited the ${asset.name} in ${placement.locationId}.`;
}

export function placeWorldAssetAtBusiness(s,value){const [assetId,businessId]=String(value||'').split(':');return placeWorldAsset(s,assetId,businessId);}

export function placeWorldAssetAtProperty(s,value){const [assetId,propertyId]=String(value||'').split(':');return placeWorldAsset(s,assetId,propertyId);}
