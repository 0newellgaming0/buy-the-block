import {CITY_NEIGHBORHOODS} from '../content/catalogs/locations.js';
import {DISTRICTS} from '../content/catalogs/rpg.js';
import {spend} from './economy.js';

export const NEIGHBORHOOD_IMPROVEMENTS=Object.freeze([
 {id:'street-lighting',name:'Street Lighting Upgrade',category:'Safety & streets',icon:'shield',price:4800,level:2,description:'Install dependable pedestrian lighting along neighborhood routes, around public spaces and near local storefronts.',effects:{safety:10,footTraffic:2},benefit:'Improves evening visibility and makes neighborhood routes more welcoming.',missionRequirements:[{category:'community_contract',completions:1}]},
 {id:'sidewalk-repair',name:'Sidewalk & Crossing Repairs',category:'Safety & streets',icon:'city-map',price:3600,level:2,description:'Repair damaged sidewalks, improve crossings and make everyday routes easier to use on foot.',effects:{footTraffic:8,transitAccess:2},benefit:'Improves pedestrian access between homes, services and local businesses.',missionRequirements:[{category:'cleanup',completions:1}]},
 {id:'community-garden',name:'Community Garden',category:'Community spaces',icon:'neighborhood',price:5200,level:3,description:'Create a resident-managed growing space with shared planting beds, seating and seasonal community activity.',effects:{greenSpace:10,localTrust:5},benefit:'Adds a shared green space and creates opportunities for resident-led activity.',missionRequirements:[{category:'community_contract',completions:3}]},
 {id:'neighborhood-watch',name:'Neighborhood Watch Network',category:'Community safety',icon:'people-group',price:6100,level:4,description:'Organize resident contacts, improve reporting and establish a consistent neighborhood presence around shared spaces.',effects:{safety:14,localTrust:4},benefit:'Strengthens local awareness and resident coordination.',missionRequirements:[{category:'security_watch',completions:1}]},
 {id:'park-restoration',name:'Park & Recreation Restoration',category:'Community spaces',icon:'house',price:7600,level:5,description:'Restore a public recreation area with maintained paths, seating and usable shared space.',effects:{greenSpace:14,localTrust:6},benefit:'Creates a more attractive place for families, residents and local events.',missionRequirements:[{category:'cleanup',completions:3},{category:'community_contract',completions:2}]},
 {id:'transit-stop',name:'Neighborhood Transit Stop',category:'Access & mobility',icon:'workshop',price:8400,level:6,description:'Improve local transit access with a maintained stop, passenger shelter and clearer connections to nearby destinations.',effects:{transitAccess:12,footTraffic:4},benefit:'Makes nearby work, services and businesses easier to reach.',missionRequirements:[{category:'logistics_run',completions:3}]}
]);

const LOCAL_BENEFITS=Object.freeze({
 'the-bottom':{'street-lighting':'Safer evening routes between homes, family services and familiar storefronts.','sidewalk-repair':'More reliable walking routes to local services and residential streets.','community-garden':'A shared growing space that supports resident activity and neighborhood pride.','neighborhood-watch':'Stronger resident coordination around familiar streets and shared spaces.','park-restoration':'More useful recreation space for families and long-term residents.','transit-stop':'Better connections from the starting neighborhood to jobs and city services.'},
 'market-row':{'street-lighting':'Improved storefront visibility and safer evening shopping routes.','sidewalk-repair':'More comfortable pedestrian access between shops and food businesses.','community-garden':'A local growing project that can support nearby vendors and community events.','neighborhood-watch':'Better after-hours awareness around busy storefronts.','park-restoration':'A shared event space that can support neighborhood markets.','transit-stop':'Easier access for shoppers and workers visiting Market Row.'},
 'rail-yards':{'street-lighting':'Better visibility along worker routes and industrial access roads.','sidewalk-repair':'Safer walking access between depots, warehouses and nearby services.','community-garden':'A green break area for workers and nearby residents.','neighborhood-watch':'Stronger local awareness around depots and industrial routes.','park-restoration':'A maintained green space for workers and nearby households.','transit-stop':'Better access to industrial jobs and delivery routes.'},
 'uptown':{'street-lighting':'Improved evening walkability around professional services and nightlife.','sidewalk-repair':'More reliable pedestrian access to higher-traffic destinations.','community-garden':'A maintained green amenity for residents and local groups.','neighborhood-watch':'More coordinated resident and visitor safety awareness.','park-restoration':'An upgraded public amenity for residents and visitors.','transit-stop':'Improved connections to workplaces, services and nightlife.'},
 'riverfront':{'street-lighting':'Safer waterfront paths and better evening visibility near venues.','sidewalk-repair':'Improved access along visitor routes and waterfront businesses.','community-garden':'A shared green space supporting waterfront residents and vendors.','neighborhood-watch':'Stronger awareness around public events and waterfront routes.','park-restoration':'A more attractive recreation and visitor destination.','transit-stop':'Easier access to waterfront businesses and entertainment.'},
 'the-cut':{'street-lighting':'Improved visibility along contested streets and community routes.','sidewalk-repair':'Safer connections between homes, local services and shared spaces.','community-garden':'A resident-led space that supports positive neighborhood activity.','neighborhood-watch':'More coordinated community presence around shared spaces.','park-restoration':'A usable gathering place for local residents.','transit-stop':'Better connections to jobs, services and progression opportunities.'}
});

const ensure=s=>{
 s.community??={condition:35,reputation:10,investorPressure:20,organizingStrength:0};
 s.community.neighborhoodImprovements??={};
 return s.community.neighborhoodImprovements;
};
export function getNeighborhoodImprovementCatalog(s,neighborhoodId){
 const neighborhood=CITY_NEIGHBORHOODS.find(x=>x.id===neighborhoodId);
 if(!neighborhood)throw new Error('Neighborhood not found.');
 const owned=ensure(s)[neighborhoodId]||[];
 return NEIGHBORHOOD_IMPROVEMENTS.map(item=>{const missionRequirements=(item.missionRequirements||[]).map(req=>({...req,completed:Number(s.missions?.mastery?.[req.category]?.completed)||0,met:(Number(s.missions?.mastery?.[req.category]?.completed)||0)>=req.completions}));return {...item,missionRequirements,missionReady:missionRequirements.every(req=>req.met),owned:owned.includes(item.id),localBenefit:LOCAL_BENEFITS[neighborhoodId]?.[item.id]||item.benefit};});
}
export function getNeighborhoodImprovementEffects(s,neighborhoodId){
 const owned=ensure(s)[neighborhoodId]||{},effects={safety:0,footTraffic:0,greenSpace:0,localTrust:0,transitAccess:0};
 const ids=Array.isArray(owned)?owned:[];
 for(const id of ids){const item=NEIGHBORHOOD_IMPROVEMENTS.find(x=>x.id===id);for(const [key,value] of Object.entries(item?.effects||{}))effects[key]=(effects[key]||0)+value;}
 return effects;
}
export function purchaseNeighborhoodImprovement(s,value,{now=Date.now()}={}){
 const [neighborhoodId,improvementId]=String(value||'').split('|');
 const neighborhood=CITY_NEIGHBORHOODS.find(x=>x.id===neighborhoodId),item=NEIGHBORHOOD_IMPROVEMENTS.find(x=>x.id===improvementId);
 if(!neighborhood||!item)throw new Error('Select a valid neighborhood improvement.');
 const district=DISTRICTS.find(x=>x.id===neighborhood.districtId);
 if(district&&((s.player.progression?.level||1)<district.unlockLevel||(s.player.progression?.streetRep||0)<district.unlockRep))throw new Error(`Unlock ${neighborhood.name} before funding its improvements.`);
 if((s.player.progression?.level||1)<item.level)throw new Error(`Reach player level ${item.level} to fund this improvement.`);
 const requirements=getNeighborhoodImprovementCatalog(s,neighborhoodId).find(x=>x.id===item.id)?.missionRequirements||[];const unmet=requirements.filter(req=>!req.met);if(unmet.length)throw new Error('Complete the required '+unmet.map(req=>req.category.replaceAll('_',' ')+' assignments ('+req.completed+'/'+req.completions+')').join(' and ')+' through Hustle & Opportunity before funding this project.');
 const records=ensure(s),owned=records[neighborhoodId]||(records[neighborhoodId]=[]);
 if(owned.includes(item.id))throw new Error('This improvement is already installed in '+neighborhood.name+'.');
 spend(s,item.price,'Neighborhood improvement: '+item.name);
 owned.push(item.id);
 s.events??=[];s.events.unshift({at:now,text:item.name+' completed in '+neighborhood.name+'. '+item.benefit});
 const localBenefit=getNeighborhoodImprovementCatalog(s,neighborhoodId).find(x=>x.id===item.id)?.localBenefit||item.benefit;
 return item.name+' installed in '+neighborhood.name+'. '+localBenefit;
}
