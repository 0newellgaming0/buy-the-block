import {CHARACTER_CLASSES} from './resources.js';
import {STARTING_TRAITS} from './player-creation.js';
export function characterBuffs(s){
 const archetype=CHARACTER_CLASSES[s?.player?.characterClass]||CHARACTER_CLASSES.hustler;
 const traits=STARTING_TRAITS.filter(x=>(s?.player?.traits||[]).includes(x.id));const trait=traits[0]||null;const traitBuffs={};for(const t of traits)for(const [key,value] of Object.entries(t.buffs||{})){if(key==='missionCategories')continue;traitBuffs[key]=(traitBuffs[key]??1)*Number(value);}
 return {archetype,trait,traits,archetypeBuffs:archetype.buffs||{},traitBuffs};
}
export function characterMultiplier(s,key){
 const {archetypeBuffs,traitBuffs}=characterBuffs(s);
 const a=Number(archetypeBuffs[key]);const t=Number(traitBuffs[key]);
 return (Number.isFinite(a)&&a>0?a:1)*(Number.isFinite(t)&&t>0?t:1);
}
export function characterReduction(s,key){
 const {archetypeBuffs,traitBuffs}=characterBuffs(s);
 const a=Number(archetypeBuffs[key]);const t=Number(traitBuffs[key]);
 return Math.max(0,Math.min(.5,(a>0?1-a:0)+(t>0?1-t:0)));
}
export function preferredMissionCategories(s){return characterBuffs(s).archetypeBuffs.missionCategories||[];}
