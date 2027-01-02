import {MACHINERY_ASSETS} from '../content/catalogs/uploaded-assets.js';
import {spend} from './economy.js';

export function machineryPrice(asset){
 const file=String(asset?.file||'');
 return /fellerBuncher/i.test(file)?14500:/frontloader|wheelLoader/i.test(file)?5200:/tableSaw/i.test(file)?1450:/circularSaw/i.test(file)?950:/trailer|flatbed/i.test(file)?Math.max(3200,Math.round(3800+(file.length%7)*450)):Math.max(850,Math.round(1800+(file.length%9)*275));
}
export function machineryLevel(asset){
 const file=String(asset?.file||'');
 return /fellerBuncher|excavator/i.test(file)?12:/frontloader|wheelLoader|crane/i.test(file)?8:/trailer|flatbed|header/i.test(file)?6:3;
}
export function machineryKind(asset){
 const file=String(asset?.file||'');
 if(/fellerBuncher|frontloader|wheelLoader|logFork/i.test(file))return 'Forestry machinery';
 if(/gasTrailer|gooseneckFlatbed|macFlatbed|semiTrailer|tractorTrailer|trailer|waterTrailer|wilsoncarTrailer/i.test(file))return 'Transport trailer';
 if(/header/i.test(file))return 'Harvester header';
 if(/cp690|x1112|walkBehind/i.test(file))return 'Harvesting machinery';
 if(/combiplow|cultivator|discOVigne|condor|terraDos|efgS50|ux5201/i.test(file))return 'Agricultural implement';
 if(/tractor|series|mt655|m504|mach4R|gl86|kExtreme|lightOptitraxx|miloStar|noahTTW|northStar|silverstar/i.test(file))return 'Agricultural tractor';
 if(/tableSaw|circularSaw/i.test(file))return 'Workshop machinery';
 return 'Agricultural machinery';
}
export function machineryDescription(asset){
 const file=String(asset?.file||'');
 if(/fellerBuncher/i.test(file))return 'A dedicated forestry machine for cutting and preparing standing timber during managed woodland operations.';
 if(/frontloader|wheelLoader|logFork/i.test(file))return 'A powered loader configured for lifting, stacking and moving timber or heavy materials around a work site.';
 if(/tableSaw|circularSaw/i.test(file))return 'A powered workshop saw for preparing timber and producing accurately cut components.';
 if(/gasTrailer|waterTrailer/i.test(file))return 'A purpose-built service trailer for transporting fuel or water to work locations and equipment.';
 if(/trailer|flatbed|semiTrailer|tractorTrailer|wilsoncarTrailer/i.test(file))return 'A transport trailer for moving equipment, materials and commercial cargo between work locations.';
 if(/header/i.test(file))return 'A harvesting attachment designed to gather the crop for a compatible harvesting machine.';
 if(/cp690|x1112|walkBehind/i.test(file))return 'Specialist harvesting machinery for crop collection and field operations.';
 if(/combiplow|cultivator|discOVigne|condor|terraDos|efgS50|ux5201/i.test(file))return 'A field implement for soil preparation, cultivation or crop-care operations.';
 if(/tractor|series|mt655|m504|mach4R|gl86|kExtreme|lightOptitraxx|miloStar|noahTTW|northStar|silverstar/i.test(file))return 'An agricultural tractor for towing implements, hauling supplies and supporting field work.';
 return 'Agricultural machinery for practical field, harvesting and material-handling work.';
}
export function buyMachinery(s,assetId,{now=Date.now()}={}){
 const asset=MACHINERY_ASSETS.find(x=>x.id===assetId);
 if(!asset||asset.folder==='industrial-construction')throw new Error('Choose player-owned machinery from the Items Market catalog. Facility machinery must be purchased for an owned production business.');
 const level=machineryLevel(asset),price=machineryPrice(asset);
 if((Number(s.player?.progression?.level)||1)<level)throw new Error(`Reach player level ${level} to purchase ${asset.name}.`);
 s.machinery??={owned:[]};s.machinery.owned??=[];
 if(s.machinery.owned.some(x=>x.assetId===assetId))throw new Error('You already own this machine.');
 spend(s,price,`Machinery purchase: ${asset.name}`);
 s.machinery.owned.push({assetId,price,level,purchasedAt:now});
 if(asset.folder==='forestry-lumber'){
  s.forestry??={equipment:[]};s.forestry.equipment??=[];
  if(!s.forestry.equipment.some(x=>x.assetId===assetId))s.forestry.equipment.push({assetId,ownedAt:now});
 }
 s.events?.unshift({at:now,text:`Purchased ${machineryKind(asset).toLowerCase()}: ${asset.name}.`});
 return `${asset.name} purchased and added to your machinery inventory.`;
}
