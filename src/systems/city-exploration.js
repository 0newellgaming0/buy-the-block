import {DISTRICTS} from '../content/catalogs/rpg.js';

const list=value=>Array.isArray(value)?value:[];

/**
 * Build a read-only, district-level view of the existing city and mission state.
 * Pixel coordinates are deliberately not inferred from the satellite source images.
 */
export function getCityExplorationOverview(state){
 const player=state?.player||{};
 const progression=player.progression||{};
 const exploration=player.statistics?.exploration||{};
 const discovered=new Set(list(exploration.uniqueLocations).map(String));
 const unlocked=new Set(DISTRICTS.filter(d=>
  Number(progression.level||1)>=d.unlockLevel&&
  Number(progression.streetRep||0)>=d.unlockRep
 ).map(d=>d.id));
 const active=state?.missions?.active;
 const offers=list(state?.missions?.offers);
 const districts=DISTRICTS.map(d=>{
  const current=player.district===d.name;
  const missionLeads=[
   ...(active?.district===d.name?[{...active,status:'active'}]:[]),
   ...offers.filter(m=>m?.district===d.name).map(m=>({...m,status:'offered'}))
  ].map(m=>({
   id:String(m.id||''),
   status:m.status,
   requester:String(m.requester||'Local contact'),
   location:String(m.location||'Unspecified location'),
   locationId:String(m.locationId||''),
   summary:String(m.summary||m.task||'Mission details are available on the mission board.'),
   risk:String(m.risk||'unrated')
  }));
  const isUnlocked=unlocked.has(d.id);
  const hasUniqueDiscovery=discovered.has(d.id)||discovered.has(d.name);
  return {
   id:d.id,name:d.name,description:d.description,risk:d.risk,travel:d.travel,
   unlockLevel:d.unlockLevel,unlockRep:d.unlockRep,
   unlocked:isUnlocked,current,discovered:hasUniqueDiscovery,
   canTravel:isUnlocked&&!current,
   canSearch:isUnlocked&&current,
   canDiscoverUnique:isUnlocked&&current&&!hasUniqueDiscovery,
   missionLeads
  };
 });
 return {
  districts,
  summary:{
   total:DISTRICTS.length,
   unlocked:districts.filter(d=>d.unlocked).length,
   discovered:districts.filter(d=>d.discovered).length,
   missionLeads:districts.reduce((n,d)=>n+d.missionLeads.length,0)
  }
 };
}
