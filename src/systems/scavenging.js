import {ITEMS} from '../content/catalogs/rpg.js';
import {DISTRICTS} from '../content/catalogs/rpg.js';
import {clamp} from '../core/constants.js';
import {resolveMarketLoot} from './underground-market.js';
import {awardXp} from './progression.js';
const TABLES={
 'The Bottom':[['snack-pack',30],['cleaning-kit',24],['bus-pass',22],['collectible-pin',18],['repair-kit',6]],
 'Market Row':[['snack-pack',24],['bus-pass',20],['collectible-pin',24],['phone-charger',20],['repair-kit',12]],
 'Rail Yards':[['repair-kit',28],['work-gloves',22],['toolkit',12],['collectible-pin',10],['scrap-metal',28]],
 'Uptown':[['phone-charger',28],['collectible-pin',30],['snack-pack',14],['first-aid',12],['premium-phone',2]],
 'Riverfront':[['collectible-pin',34],['snack-pack',18],['first-aid',16],['phone-charger',22],['toolkit',6]],
 'The Cut':[['repair-kit',25],['work-gloves',20],['scrap-metal',30],['first-aid',15],['toolkit',6],['collectible-pin',4]]
};
export function searchDistrict(s,{random=Math.random}={}){if(s.player.stamina<5)throw new Error('You need 5 stamina to search this area.');s.player.stamina-=5;s.player.hunger=clamp(s.player.hunger-2);const district=DISTRICTS.find(d=>d.name===s.player.district)||DISTRICTS[0];const table=TABLES[district.name]||TABLES['The Bottom'];const awareness=Math.max(0,Number(s.player.awareness)||0);const chance=Math.min(.92,.68+awareness*.01+district.risk*.035);const roll=random();if(roll>chance){s.events.unshift({at:Date.now(),text:`Searched ${district.name}; nothing useful turned up.`});return `You searched ${district.name}, but came up empty. Keep looking elsewhere.`;}const total=table.reduce((n,x)=>n+x[1],0);let pick=random()*total;let id=table[table.length-1][0];for(const [item,weight] of table){pick-=weight;if(pick<=0){id=item;break;}}const item=ITEMS.find(x=>x.id===id);if(!item)throw new Error('Search table contains an unavailable item.');const row=s.inventory.items.find(x=>x.id===id);if(row)row.qty++;else s.inventory.items.push({id,qty:1,foundAt:s.player.district,foundAt:Date.now(),rarity:item.rarity||'common'});s.player.awareness=Math.min(20,awareness+0.2);awardXp(s,2);const marketLoot=random()<.18?resolveMarketLoot(s,{random}):'';s.events.unshift({at:Date.now(),text:`Found ${item.name} while searching ${district.name}.`});return `You found ${item.name} in ${district.name}. Added to inventory.${marketLoot?` ${marketLoot}`:''}`;}
