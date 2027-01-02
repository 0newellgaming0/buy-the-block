import {WORLD_ASSET_CATALOG,CITY_PROP_ASSETS,COMMERCIAL_PROP_ASSETS,FORESTRY_ASSETS,INDUSTRIAL_ASSETS,TOOL_FURNITURE_ASSETS,CONSTRUCTION_MATERIAL_ITEMS,UPLOADED_INVENTORY_ITEMS} from '../content/catalogs/uploaded-assets.js';
import {CITY_NEIGHBORHOODS} from '../content/catalogs/locations.js';
import {FORESTRY_AREAS} from '../content/catalogs/forestry.js';
import {BUSINESS_LISTINGS} from '../content/catalogs/businesses.js';
import {COMMERCIAL_FIXTURE_ASSETS} from '../content/catalogs/uploaded-assets.js';
import {spend} from './economy.js';
import {advanceVehicleWear} from './vehicles.js';

const byId=new Map(WORLD_ASSET_CATALOG.map(asset=>[asset.id,asset]));
const cityLocation=value=>CITY_NEIGHBORHOODS.find(x=>x.id===value||x.name.toLowerCase()===String(value||'').toLowerCase()||x.districtId===value);
const ensureWorld=s=>{s.worldAssets??={placements:[],history:[]};s.worldAssets.placements??=[];s.worldAssets.history??=[];return s.worldAssets;};
const ensureForestry=s=>{s.forestry??={selectedArea:FORESTRY_AREAS[0]?.id||'pine-ridge'};s.forestry.siteAssets??={};return s.forestry;};
const industrialEquipmentRole=file=>/crane|steelDropDeck|excavator|fork|loader/i.test(file)?'handling':/cementMixer/i.test(file)?'processing':/waterPump|generator|compressor/i.test(file)?'utilities':/warehouse|container|coveredStorage|metalShelves|storageEarthworks|cageContainer|containerPallet|waterBarrelRack|constructionMaterial/i.test(file)?'storage':'site-fixture';
const commercialFixtureProfile=file=>/bankATM/i.test(file)?{role:'financial-service',efficiency:2}:/arcade/i.test(file)?{role:'entertainment',efficiency:3}:/foodPantry/i.test(file)?{role:'food-storage',efficiency:2}:{role:'site-fixture',efficiency:0};
const EXCLUDED_FIXTURE_BUSINESS=/company01|community-bank|bank|4bayGarage|garage|pharmacy|property-group|research-lab/i;
export function canInstallCommercialFixture(assetId,businessId){
 const asset=byId.get(assetId),business=BUSINESS_LISTINGS.find(x=>x.id===businessId);
 if(!asset||!business||!COMMERCIAL_FIXTURE_ASSETS.some(x=>x.id===assetId)||business.investmentProperty||EXCLUDED_FIXTURE_BUSINESS.test(`${business.id} ${business.assetId||''} ${business.image||''}`))return false;
 if(/foodPantry/i.test(asset.file))return /food|retail|cafe|dairy|market|delivery/i.test(`${business.category} ${business.name}`);
 if(/arcade/i.test(asset.file))return /entertainment|retail|cafe|market|legitimate business/i.test(business.category)||/market|lounge|cafe/i.test(business.id);
 return /retail|food|fuel|entertainment|legitimate business|delivery/i.test(business.category)||/corner-store|community-cafe|delivery-depot|afterhours-market|underground-lounge/i.test(business.id);
}

const isHomeGarageAsset=asset=>!!asset&&asset.folder==='commercial-property-business-locations'&&/garage/i.test(asset.file);
const isHomeStorageAsset=asset=>!!asset&&(
 asset.folder==='forestry-lumber'&&/firewoodShed|sawmillContainer|smallWoodDeposit/i.test(asset.file)||
 asset.folder==='industrial-construction'&&/warehouse|container(?!.*(?:locked|cage|pallet))|coveredStorage|metalShelves|storageEarthworks|waterBarrelRack/i.test(asset.file)||
 asset.folder==='city-neighborhood-props'&&/firePlugHut|garbageContainer/i.test(asset.file)||
 asset.folder==='tools-furniture-auto-parts'&&/barrel/i.test(asset.file)
);
const isHomeFurnitureAsset=asset=>!!asset&&asset.folder==='tools-furniture-auto-parts'&&/^(?:store_chair04|store_table04|store_tableChairs(?:04|Empty01|Empty02)_PREFAB|store_carpentryTable_PREFAB(?:01)?|store_officeDesk01|store_carJack)\.png$/i.test(asset.file);
const homeAddon=asset=>isHomeGarageAsset(asset)||isHomeStorageAsset(asset)||isHomeFurnitureAsset(asset);
const propertyFor=(s,id)=> (s.housing?.properties||[]).find(x=>x.id===(id||s.housing?.currentHomeId)&&x.owner==='player');
export function hasHomeGarageAndJack(s,homeId=s.housing?.currentHomeId){
 const home=propertyFor(s,homeId),rows=home?.installedAssets||[];
 return !!home&&rows.some(row=>isHomeGarageAsset(getWorldAsset(row.assetId)))&&rows.some(row=>/carJack/i.test(getWorldAsset(row.assetId)?.file||''));
}
const placementCost=asset=>asset.folder==='commercial-property-business-locations'?350:asset.folder==='city-neighborhood-props'?(/playground|basketball|football|weightBench/i.test(asset.file)?650:/busStation|busStop|billboard|observationTower|watchtower|waterTower/i.test(asset.file)?900:250):asset.folder==='industrial-construction'?(/factory|quarry|refinery|crusher|crane|excavator/i.test(asset.file)?4500:850):asset.folder==='tools-furniture-auto-parts'?(/carJack|airPump|carpentryTable/i.test(asset.file)?180:65):0;

export {WORLD_ASSET_CATALOG,CITY_PROP_ASSETS,COMMERCIAL_PROP_ASSETS,FORESTRY_ASSETS,INDUSTRIAL_ASSETS,TOOL_FURNITURE_ASSETS};
export function getWorldAsset(assetId){return byId.get(assetId)||null;}
export function getWorldAssetPlacements(s,locationId=null){const rows=s.worldAssets?.placements||[];return locationId?rows.filter(x=>x.locationId===locationId):rows.slice();}
export function buyIndustrialEquipment(s,assetId,businessId){
 const asset=getWorldAsset(assetId),definition=BUSINESS_LISTINGS.find(x=>x.id===businessId),owned=(s.businessAssets||[]).find(x=>x.id===businessId);
 if(!asset||asset.folder!=='industrial-construction'||/cementFactory|ironFactory|oilPlant|refinery|stoneCrusher|debrisCrusher|stoneQuarry/i.test(asset.file)||!owned||!definition||definition.category!=='Industrial & logistics')throw new Error('Select actual industrial work equipment and an owned industrial facility. Production factories are purchased as businesses, not equipment.');
 const role=industrialEquipmentRole(asset.file);
 if(!['processing','handling','utilities'].includes(role))throw new Error('This uploaded asset is a storage or site fixture, not powered work machinery.');
 owned.equipment??=[];if(owned.equipment.some(x=>x.assetId===assetId))throw new Error('This work machine is already owned by the facility.');
 const cost=placementCost(asset)*10;spend(s,cost,`Industrial work equipment: ${asset.name}`);
 owned.equipment.push({assetId,role,ownedAt:Date.now()});
 owned.equipmentStats??={};owned.equipmentStats[role]=(Number(owned.equipmentStats[role])||0)+1;
 return `${asset.name} purchased as ${role} work equipment for ${definition.name}. It is now available for the facility's work orders.`;
}
export function getWorldAssetCost(assetId){const asset=getWorldAsset(assetId);return asset?placementCost(asset):null;}

export function placeWorldAsset(s,assetId,targetId=null){
 const asset=getWorldAsset(assetId);if(!asset)throw new Error('World asset not found.');
 if(/lockedContainer/i.test(asset.file))throw new Error('Locked containers are loot-cache artwork for random finds and missions, not installable property or business assets.');
 if(asset.placement==='forestry-product-artwork')throw new Error('This is inventory product artwork for logs, firewood or milled boards, not an installable world asset.');
 if(homeAddon(asset)&&targetId&&propertyFor(s,targetId)){
  const home=propertyFor(s,targetId);home.installedAssets??=[];
  if(home.installedAssets.some(row=>row.assetId===assetId))throw new Error('This home addition is already installed.');
  if(/carJack/i.test(asset.file)&&!home.installedAssets.some(row=>isHomeGarageAsset(getWorldAsset(row.assetId))))throw new Error('Purchase and install a small or large garage at this residence before installing a floor jack.');
  if(isHomeFurnitureAsset(asset)){
   const item=UPLOADED_INVENTORY_ITEMS.find(x=>x.assetId===assetId);
   if(item?.craftOnly){
    const row=(s.inventory?.items||[]).find(x=>x.id===item.id&&Number(x.qty)>0);
    if(!row)throw new Error(`Craft ${asset.name} and keep it in inventory before installing the carpentry station.`);
    row.qty=Math.max(0,Number(row.qty)-1);s.inventory.items=s.inventory.items.filter(x=>Number(x.qty)>0);
   }
  }
  const cost=placementCost(asset);spend(s,cost,`Home addition: ${asset.name}`);
  const role=isHomeGarageAsset(asset)?'home-garage':isHomeStorageAsset(asset)?'home-storage':'home-furniture',installed={assetId,installedAt:Date.now(),role};
  home.installedAssets.push(installed);
  return isHomeGarageAsset(asset)?`${asset.name} added to ${home.name}. Vehicle repairs and race upgrades can now be performed here with a floor jack.`:`${asset.name} installed at ${home.name} as ${role}. Storage capacity increased.`;
 }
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
  if(asset.placement==='forestry-work-equipment')throw new Error('Forestry machinery is purchased as owned work equipment and used for production; it is not installed as a site prop.');
  if(asset.placement==='non-placeable-natural-feature')throw new Error('This is a natural forestry feature or loose site prop. It is not installable equipment or a business function.');
  const f=ensureForestry(s),areaId=targetId||f.selectedArea||FORESTRY_AREAS[0]?.id;
  if(!FORESTRY_AREAS.some(x=>x.id===areaId))throw new Error('Choose a valid forestry site for this asset.');
  const rows=f.siteAssets[areaId]??(f.siteAssets[areaId]=[]);
  if(rows.some(x=>x.assetId===assetId))throw new Error('This forestry asset is already installed at that site.');
  rows.push({assetId,installedAt:Date.now()});return `${asset.name} added to ${FORESTRY_AREAS.find(x=>x.id===areaId).name}.`;
 }
 if(asset.folder==='commercial-property-business-locations'){
  const owned=(s.businessAssets||[]).find(x=>x.id===(targetId||''));
  if(!owned)throw new Error('Acquire a business before installing its storefront fixtures.');
  if(!canInstallCommercialFixture(assetId,targetId))throw new Error('This asset is not an installable fixture for this location. Commercial investment properties, banks, office/company buildings and garages are not fixture-installation targets.');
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
  const role=industrialEquipmentRole(asset.file);if(['processing','handling','utilities'].includes(role))throw new Error('Powered industrial machinery is purchased as owned work equipment, not installed as a decorative fixture.');
  const cost=placementCost(asset);spend(s,cost,`Industrial storage or site fixture: ${asset.name}`);
  const capacity=role==='storage'?(/warehouse|storageEarthworks/i.test(asset.file)?80:/container|cageContainer|coveredStorage/i.test(asset.file)?30:15):0;
  owned.installedAssets.push({assetId,installedAt:Date.now(),role,capacity});
  if(capacity)owned.storageCapacity=(Number(owned.storageCapacity)||0)+capacity;
  return capacity?`${asset.name} installed. Facility storage capacity +${capacity}.`:`${asset.name} installed at the industrial facility.`;
 }
 if(asset.folder==='tools-furniture-auto-parts'){
  if(/airPump/i.test(asset.file)){
   const business=(s.businessAssets||[]).find(x=>x.id===targetId),definition=BUSINESS_LISTINGS.find(x=>x.id===targetId);
   if(!business||!definition||definition.category!=='Fuel & convenience')throw new Error('The air pump belongs at an owned gas station, not at a residence.');
   business.installedAssets??=[];if(business.installedAssets.some(x=>x.assetId===assetId))throw new Error('An air pump is already installed at this gas station.');
   spend(s,placementCost(asset),`Gas-station air pump: ${asset.name}`);
   business.installedAssets.push({assetId,installedAt:Date.now(),role:'tire-air-pump'});
   return `${asset.name} installed at ${definition.name}. Tire-pressure service is now available here.`;
  }
  const home=propertyFor(s,targetId);
  if(!home)throw new Error('Own a residence before installing this workshop or furniture asset.');
  if(!isHomeFurnitureAsset(asset))throw new Error('This is an inventory supply, production pallet or non-installable prop. Purchase or produce it for inventory instead of installing it as a home amenity.');
  home.installedAssets??=[];if(home.installedAssets.some(x=>x.assetId===assetId))throw new Error('This asset is already installed at this property.');
  if(/carJack/i.test(asset.file)&&!home.installedAssets.some(row=>isHomeGarageAsset(getWorldAsset(row.assetId))))throw new Error('Install a small or large garage at this residence before adding the floor jack.');
  const cost=placementCost(asset);spend(s,cost,`Property fixture: ${asset.name}`);
  home.installedAssets.push({assetId,installedAt:Date.now(),role:/carJack/i.test(asset.file)?'vehicle-floor-jack':'home-fixture'});return `${asset.name} installed at ${home.name}.`;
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
  if(i>=0){const [row]=rows.splice(i,1),asset=getWorldAsset(row.assetId);if(asset?.folder==='industrial-construction'&&row.role==='storage'){business.storageCapacity=Math.max(0,(Number(business.storageCapacity)||0)-(Number(row.capacity)||0));}else if(asset?.folder==='commercial-property-business-locations'){const profile=commercialFixtureProfile(asset.file),loss=Number(row.efficiencyBonus??profile.efficiency)||0;if(loss){business.fixtureStats??={};business.fixtureStats[profile.role]=Math.max(0,(Number(business.fixtureStats[profile.role])||1)-1);business.efficiency=Math.max(0,(Number(business.efficiency)||0)-loss);}}return `${asset?.name||'Industrial asset'} removed from the facility.`;}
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
  if(/bench/i.test(asset.file)&&!/weightBench/i.test(asset.file)){
   const energy=Math.min(10,(Number(s.player.maxEnergy)||100)-(Number(s.player.energy)||0)),stamina=Math.min(5,(Number(s.player.maxStamina)||100)-(Number(s.player.stamina)||0));
   if(energy<=0&&stamina<=0)throw new Error('You are already fully rested.');
   s.player.energy=(Number(s.player.energy)||0)+energy;s.player.stamina=(Number(s.player.stamina)||0)+stamina;
   return `Rested at the neighborhood bench. Energy +${energy}, stamina +${stamina}.`;
  }
  if(/busStop|busStation/i.test(asset.file)){
   ensureWorld(s).transitPassUntil=Date.now()+24*60*60*1000;
   return 'A 24-hour local transit pass is active. District travel fares are reduced by 25%.';
  }
  if(/garbageCart|garbageContainer/i.test(asset.file)){
   if(s.community)s.community.condition=Math.min(100,(Number(s.community.condition)||0)+3);
   return 'Neighborhood waste service completed. Community condition +3.';
  }
  if(/watchtower|observationTower/i.test(asset.file)){
   s.community??={};s.community.security=Math.min(100,(Number(s.community.security)||0)+2);
   return 'Neighborhood watch post improved local security by 2 points.';
  }
  if(/basketball|football|weightBench|playground/i.test(asset.file)){
   if((Number(s.player?.energy)||0)<5)throw new Error('You need 5 energy to use this recreation equipment.');
   s.player.energy=Math.max(0,s.player.energy-5);s.player.gymExperience=(Number(s.player.gymExperience)||0)+2;
   if(s.events)s.events.unshift({at:Date.now(),text:`You used the ${asset.name} in ${placement.locationId} for community recreation.`});
   return `Community workout completed at the ${asset.name}. +2 Gym XP · −5 Energy.`;
  }
  if(s.events)s.events.unshift({at:Date.now(),text:`You visited the ${asset.name} in ${placement.locationId}.`});
  return `You visited the ${asset.name} in ${placement.locationId}.`;
 }
 for(const business of s.businessAssets||[]){
  if(targetId&&business.id!==targetId)continue;
  const installed=(business.installedAssets||[]).find(row=>row.id===placementId||row.assetId===assetId);
  if(!installed)continue;
  const asset=getWorldAsset(installed.assetId),definition=BUSINESS_LISTINGS.find(x=>x.id===business.id);
  if(/airPump/i.test(asset?.file||'')){
   if(definition?.category!=='Fuel & convenience')throw new Error('This air pump is not installed at a gas station.');
   advanceVehicleWear(s);
   const vehicle=(s.vehicles?.owned||[]).find(row=>row.id===s.vehicles?.active);
   if(!vehicle)throw new Error('Select an owned vehicle before using the gas-station tire pump.');
   const current=Number(vehicle.tirePressure??100),restored=Math.min(35,100-current);
   if(restored<=0)throw new Error('The selected vehicle tire pressure is already full.');
   spend(s,5,'Gas-station tire air service');vehicle.tirePressure=current+restored;
   return `${asset.name} restored ${restored}% tire pressure at ${definition.name}.`;
  }
 }
 for(const home of s.housing?.properties||[]){
  if(targetId&&home.id!==targetId)continue;
  const installed=(home.installedAssets||[]).find(row=>row.id===placementId||row.assetId===assetId);
  if(!installed)continue;
  const asset=getWorldAsset(installed.assetId);if(!asset)throw new Error('The installed property asset definition is unavailable.');
  const vehicle=(s.vehicles?.owned||[]).find(row=>row.id===s.vehicles?.active);
  if(/airPump/i.test(asset.file))throw new Error('Air pumps are gas-station tire-service equipment, not home fuel pumps.');
  if(/chair/i.test(asset.file)){
   const restored=Math.min(8,(Number(s.player.maxEnergy)||100)-(Number(s.player.energy)||0));
   if(restored<=0)throw new Error('Your energy is already full.');
   s.player.energy=(Number(s.player.energy)||0)+restored;return `You rested in the ${asset.name}. Energy +${restored}.`;
  }
  if(/carpentryTable/i.test(asset.file))return `${asset.name} is ready. Its installed workshop bonus reduces home crafting material requirements.`;
  if(/carJack/i.test(asset.file)){
   if(!hasHomeGarageAndJack(s,home.id))throw new Error('A floor jack can only be used at a residence with an installed small or large garage.');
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
