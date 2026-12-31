import {characterMultiplier} from './character-bonuses.js';
import {PROGRESSION} from '../content/catalogs/progression.js';
import {clamp} from '../core/constants.js';
import {scaleReward,scaleChallenge} from './difficulty.js';
import {STARTING_TRAITS} from './player-creation.js';
import {activeHomeBuffs} from './property.js';
export function xpThresholdForLevel(level){
 const n=Math.max(1,Math.floor(Number(level)||1));
 if(n<PROGRESSION.levelXp.length)return PROGRESSION.levelXp[n]??Infinity;
 const last=PROGRESSION.levelXp.at(-1),step=last-PROGRESSION.levelXp.at(-2),beyond=n-(PROGRESSION.levelXp.length-1);
 return last+beyond*step+75*beyond*(beyond+1)/2;
}
export function levelForXp(totalXp){
 const parsed=Number(totalXp),xp=Number.isFinite(parsed)?Math.max(0,parsed):0;
 // Thresholds are strictly increasing; exponential bracketing plus binary search
 // keeps imports and very high-XP saves bounded instead of walking every level.
 let low=0,high=1;
 while(xp>=xpThresholdForLevel(high)){low=high;high*=2;}
 while(low+1<high){const mid=Math.floor((low+high)/2);if(xp>=xpThresholdForLevel(mid))low=mid;else high=mid;}
 return low+1;
}

// Repairs a level that was rolled back by the former UI action wrapper. It derives
// level from already-earned XP and deliberately does not grant historical points
// again; the existing saved skill-point balance is left untouched.
export function reconcilePlayerLevelFromXp(s){const p=s?.player?.progression;if(!p||s.settings?.cheatMode)return false;const current=Math.max(1,Math.floor(Number(p.level)||1));const earned=levelForXp(p.xp);if(earned<=current)return false;p.level=earned;return true}

function refillDepletableMeters(s){
 const p=s.player;p.energy=Math.max(1,Number(p.maxEnergy)||100);p.stamina=Math.max(1,Number(p.maxStamina)||100);p.health=Math.max(1,Number(p.maxHealth)||100);p.hunger=100;p.hygiene=100;p.hospitalized=false;
 const now=Date.now();p.resourceClock={updatedAt:now,energyRemainderMs:0,staminaRemainderMs:0};p.healthClock={updatedAt:now,remainderMs:0};p.hungerClock={updatedAt:now,remainderMs:0};
}
export function awardXp(s,amount){amount=scaleReward(s,Number(amount||0)*characterMultiplier(s,'xp'));const p=s.player.progression;p.xp=Math.max(0,Number(p.xp)||0)+amount;let leveled=false;while(p.xp>=xpThresholdForLevel(p.level)){p.level++;p.skillPoints=(p.skillPoints||0)+2;refillDepletableMeters(s);leveled=true;s.events.unshift({at:Date.now(),text:`You reached level ${p.level}. Your Energy, Stamina, Health, Hunger and Hygiene have been fully restored.`})}return leveled}
export const STREET_TRACK_RANKS=Object.freeze([
 {level:1,name:'Unknown'},{level:6,name:'Recognized'},{level:11,name:'Connected'},{level:16,name:'Respected'},{level:21,name:'Influential'},
 {level:26,name:'Established'},{level:31,name:'Prominent'},{level:36,name:'Esteemed'},{level:41,name:'Iconic'},{level:46,name:'Legendary'}
]);
export const HEAT_TRACK_RANKS=Object.freeze([
 {level:1,name:'Off the Radar'},{level:6,name:'Known Face'},{level:11,name:'Person of Interest'},{level:16,name:'Under Watch'},{level:21,name:'High Priority'},
 {level:26,name:'Serious Threat'},{level:31,name:'Major Target'},{level:36,name:'Public Enemy'},{level:41,name:'National Threat'},{level:46,name:'Most Wanted'}
]);
const TRACK_LEVEL_XP=100,TRACK_RANK_INTERVAL=5,TRACK_MAX_LEVEL=50;
function rankIndexForLevel(level){return Math.min(9,Math.floor((Math.max(1,level)-1)/TRACK_RANK_INTERVAL))}
function ensureTrack(p,key){
 const ranks=key==='streetRepTrack'?STREET_TRACK_RANKS:HEAT_TRACK_RANKS;
 const defaults={xp:0,level:1,rank:0,rankName:ranks[0].name};
 p[key]={...defaults,...(p[key]||{})};
 p[key].xp=Math.max(0,Number(p[key].xp)||0);
 p[key].level=Math.min(TRACK_MAX_LEVEL,Math.max(1,Math.floor(Number(p[key].level)||1)));
 // Rank is derived from level so every rank always contains exactly five levels.
 p[key].rank=rankIndexForLevel(p[key].level);
 p[key].rankName=ranks[p[key].rank].name;
 return p[key];
}
function awardTrackProgress(s,key,amount,ranks){
 const p=s.player.progression,track=ensureTrack(p,key),gain=Math.max(0,Number(amount)||0);
 if(!gain||track.level>=TRACK_MAX_LEVEL)return {levels:0,ranks:0};
 track.xp+=gain;let levels=0,rankUps=0;
 while(track.level<TRACK_MAX_LEVEL&&track.xp>=track.level*TRACK_LEVEL_XP){
  const oldRank=track.rank;track.level++;levels++;p.skillPoints=(p.skillPoints||0)+1;
  s.events.unshift({at:Date.now(),text:`${key==='streetRepTrack'?'Street reputation':'Heat'} reached Level ${track.level}. +1 skill point.`});
  const nextRank=rankIndexForLevel(track.level);
  if(nextRank>oldRank){p.skillPoints=(p.skillPoints||0)+1;rankUps++;s.events.unshift({at:Date.now(),text:`${key==='streetRepTrack'?'Street reputation':'Heat'} rank advanced to ${ranks[nextRank].name}. +1 skill point.`});}
  track.rank=nextRank;track.rankName=ranks[nextRank].name;
 }
 return {levels,ranks:rankUps};
}
export function addReputation(s,amount){const home=activeHomeBuffs(s);const reputationBoost=amount>=0?1+(Number(home.reputation)||0)/100:1;const adjusted=amount>=0?scaleReward(s,amount*characterMultiplier(s,'reputation')*reputationBoost):Math.round(scaleChallenge(s,amount));const p=s.player.progression;p.streetRep=clamp((Number(p.streetRep)||0)+adjusted,0,100);if(adjusted>0)awardTrackProgress(s,'streetRepTrack',adjusted,STREET_TRACK_RANKS);return p.streetRep}
export function addHeat(s,amount){if(s.settings?.cheats?.noHeat)return 0;const safeHome=s.housing?.currentHomeId==='grandmas-house'&&s.housing?.properties?.some(x=>x.id==='grandmas-house'&&x.owner==='player'&&x.occupant==='player');const protectedAmount=safeHome?amount*.1:amount;const gained=Math.max(0,Math.round(scaleChallenge(s,protectedAmount*characterMultiplier(s,'heat'))));s.player.progression.heat=clamp(Math.round((Number(s.player.progression.heat)||0)+gained),0,PROGRESSION.maxHeat);if(gained>0)awardTrackProgress(s,'heatTrack',gained,HEAT_TRACK_RANKS);return s.player.progression.heat}
export function coolHeat(s,amount){s.player.progression.heat=clamp(Math.round(s.player.progression.heat-amount),0,PROGRESSION.maxHeat)}
export function xpToNext(s){const p=s.player.progression;return Math.max(0,xpThresholdForLevel(p.level)-p.xp)}

export function spendPlayerSkillPoint(s,stat){
 const p=s.player.progression;if((p.skillPoints||0)<1)throw new Error('You do not have an unspent skill point.');
 if(String(stat).startsWith('trait:')){const id=String(stat).slice(6),trait=STARTING_TRAITS.find(x=>x.id===id);if(!trait)throw new Error('Choose a valid trait.');s.player.traits ||= [];if(s.player.traits.includes(id))throw new Error('You already unlocked this trait.');s.player.traits.push(id);p.skillPoints--;return `${trait.name} trait unlocked.`;}
 const allowed=['strength','defense','speed','dexterity','energy','stamina','intelligence','business','technical','influence','manualLabor','endurance'];if(!allowed.includes(stat))throw new Error('Choose a valid attribute, skill or trait.');p.skillPoints--;if(['strength','defense','speed','dexterity'].includes(stat))s.player[stat]=(s.player[stat]||1)+1;else if(stat==='energy'){s.player.baseMaxEnergy=(Number(s.player.baseMaxEnergy)||Number(s.player.maxEnergy)||100)+10;s.player.maxEnergy=(Number(s.player.maxEnergy)||100)+10;}else if(stat==='stamina'){s.player.maxStamina=(Number(s.player.maxStamina)||100)+10;}else p[stat]=(p[stat]||1)+1;return stat==='energy'?'Maximum Energy increased by 10.':stat==='stamina'?'Maximum Stamina increased by 10.':`${stat} increased by 1.`;
}


export function progressionTrackSummary(p,key){const track=ensureTrack(p,key),ranks=key==='streetRepTrack'?STREET_TRACK_RANKS:HEAT_TRACK_RANKS;const nextLevel=track.level<TRACK_MAX_LEVEL?track.level+1:null;return {level:track.level,rank:track.rank,rankNumber:track.rank+1,rankName:ranks[track.rank].name,levelsInRank:((track.level-1)%TRACK_RANK_INTERVAL)+1,levelsPerRank:TRACK_RANK_INTERVAL,xp:track.xp,xpToNext:nextLevel?Math.max(0,track.level*TRACK_LEVEL_XP-track.xp):0,nextRankLevel:track.rank<ranks.length-1?ranks[track.rank+1].level:null,rankXpProgress:((track.level-1)%TRACK_RANK_INTERVAL)+1,maxLevel:TRACK_MAX_LEVEL,maxRank:ranks.length}} 

// Read-only consistency check. It deliberately never repairs or discards saved points.
// Player level-ups award two points; an unspent balance above all points earned by
// the current level indicates that the save needs inspection, not automatic mutation.
export function auditPlayerProgression(s){
 const p=s?.player?.progression||{};
 const level=Math.max(1,Math.floor(Number(p.level)||1));
 const skillPoints=Math.max(0,Math.floor(Number(p.skillPoints)||0));
 const street=ensureTrack(p,'streetRepTrack'),heat=ensureTrack(p,'heatTrack');
 const trackAwards=Math.max(0,street.level-1)+Math.max(0,heat.level-1)+Math.max(0,street.rank)+Math.max(0,heat.rank);
 const totalLevelPoints=Math.max(0,(level-1)*2)+trackAwards;
 const unaccountedSkillPoints=Math.max(0,skillPoints-totalLevelPoints);
 return {level,skillPoints,totalLevelPoints,unaccountedSkillPoints,consistent:unaccountedSkillPoints===0};
}
