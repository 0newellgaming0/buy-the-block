import {OPPORTUNITIES} from '../content/catalogs/opportunities.js';
import {PROGRESSION} from '../content/catalogs/progression.js';
import {clamp,money} from '../core/constants.js';
import {earn,spend,record} from './economy.js';
import {awardXp,addReputation,addHeat} from './progression.js';
import {equipmentBonuses} from './inventory.js';
import {successChanceAdjustment,scaleCost} from './difficulty.js';
import {activeHomeBuffs} from './property.js';
export const OPPORTUNITY_MASTERY_THRESHOLDS=Object.freeze([0,1,3,6,9,15]);
export function opportunityMasteryLevel(completed=0){const count=Math.max(0,Math.floor(Number(completed)||0));let level=0;for(let i=1;i<OPPORTUNITY_MASTERY_THRESHOLDS.length;i++){if(count>=OPPORTUNITY_MASTERY_THRESHOLDS[i])level=i;else break;}return level;}
export function opportunityMastery(s,id){const record=s.missions?.mastery?.[`opportunity:${id}`]||{completed:0,level:0};const completed=Math.max(0,Number(record.completed)||0);return {...record,completed,level:opportunityMasteryLevel(completed),next:OPPORTUNITY_MASTERY_THRESHOLDS[Math.min(5,opportunityMasteryLevel(completed)+1)]??15};}
export function availableOpportunities(s){return OPPORTUNITIES.filter(o=>s.player.progression.level>=o.minLevel)}
export function performOpportunity(s,id,{random=Math.random}={}){
 const o=OPPORTUNITIES.find(x=>x.id===id);if(!o)throw new Error('That opportunity is no longer available.');
 if(s.player.progression.level<o.minLevel)throw new Error(`Reach level ${o.minLevel} to access this opportunity.`);
 if(s.player.stamina<o.stamina)throw new Error('You are too exhausted for this opportunity. Rest first.');
 if(s.player.hunger<o.hunger)throw new Error('You need to eat before taking this opportunity.');
 if(o.entryCost>0)spend(s,o.entryCost,`${o.name} entry cost`);
 s.player.stamina=Math.max(0,s.player.stamina-o.stamina);s.player.hunger=clamp(s.player.hunger-o.hunger);
 const p=s.player.progression;const home=activeHomeBuffs(s);const gear=equipmentBonuses(s);const physicalStats=['strength','speed','defense','dexterity'].reduce((n,k)=>n+Math.max(0,(s.player[k]||1)-1),0);const physicalBonus=Math.min(.12,physicalStats*.002);const chance=clamp(o.success+successChanceAdjustment(s)+physicalBonus+((p.intelligence-1)+(home.intelligence||0))*PROGRESSION.intelligenceChanceBonus+p.streetRep*PROGRESSION.streetRepChanceBonus-p.heat*PROGRESSION.heatSuccessPenalty+((gear.technical+gear.social)+(home.technical||0))*.01,0.12,0.98);
 const success=random()<chance;const heat=Math.max(0,Math.round(o.heat*(success?1:1.55)*(1-(home.heatReduction||0)/100)));addHeat(s,heat);
 if(success){const mastery=opportunityMastery(s,id);const rewardBonus=mastery.level>=5?0.10:0;const xpBonus=mastery.level>=5?0.10:0;const amount=Math.round((o.rewardMin+random()*(o.rewardMax-o.rewardMin))*(1+rewardBonus));const paid=earn(s,amount,`${o.name} payout`);awardXp(s,Math.round(o.xp*(1+xpBonus+(home.opportunityXp||0)/100)));addReputation(s,o.streetRep);s.missions.mastery ||= {};const key=`opportunity:${id}`,record=s.missions.mastery[key]||{completed:0,level:0,perkUnlocked:false};record.completed=(Number(record.completed)||0)+1;record.level=opportunityMasteryLevel(record.completed);record.perkUnlocked=record.level===5;s.missions.mastery[key]=record;s.events.unshift({at:Date.now(),text:`You completed: ${o.name}. You earned ${money(paid)} and drew ${heat} heat. Opportunity mastery: Level ${record.level}/5 (${record.completed}/15).`});return `${o.name} paid ${money(paid)}. Heat +${heat}. Opportunity mastery Level ${record.level}/5.`}
 const loss=Math.min(s.player.cash,scaleCost(s,Math.round(Math.max(10,o.entryCost+o.rewardMin*0.18))));if(loss){s.player.cash-=loss;record(s,`${o.name} setback`,-loss)}awardXp(s,Math.max(4,Math.round(o.xp*.35)));s.events.unshift({at:Date.now(),text:`${o.name} went sideways. You lost ${money(loss)} and attracted attention.`});return `${o.name} failed. You lost ${money(loss)} and gained ${heat} heat.`
}
