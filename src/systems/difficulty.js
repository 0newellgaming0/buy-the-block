export const DIFFICULTY_PRESETS=Object.freeze({
 easy:{id:'easy',name:'Easy',description:'A more forgiving start: stronger rewards and buffs, lower cash costs and softer setbacks.',income:1.15,rewards:1.15,costs:0.85,buffs:1.15,challenge:0.85},
 medium:{id:'medium',name:'Medium',description:'The standard BUY THE BLOCK balance. No global advantages or penalties.',income:1,rewards:1,costs:1,buffs:1,challenge:1},
 hard:{id:'hard',name:'Hard',description:'A tougher climb: reduced earnings and buffs, higher cash costs and harsher setbacks.',income:0.85,rewards:0.85,costs:1.15,buffs:0.85,challenge:1.15}
});
export function difficultyModifiers(s){return DIFFICULTY_PRESETS[s?.player?.difficulty]||DIFFICULTY_PRESETS.medium;}
export function scaleIncome(s,amount){return Math.max(0,Math.round(Number(amount||0)*difficultyModifiers(s).income));}
export function scaleReward(s,amount){return Math.max(0,Math.round(Number(amount||0)*difficultyModifiers(s).rewards));}
export function scaleCost(s,amount){return Math.max(0,Math.round(Number(amount||0)*difficultyModifiers(s).costs));}
export function scaleBuff(s,amount){return Number(amount||0)*difficultyModifiers(s).buffs;}
export function scaleChallenge(s,amount){return Number(amount||0)*difficultyModifiers(s).challenge*adaptiveChallengeMultiplier(s);}
export function successChanceAdjustment(s){return (1-difficultyModifiers(s).challenge)*0.10;}

/** Small, bounded local adjustment based on recent single-player combat outcomes. */
export function adaptiveChallengeMultiplier(s){
 if(s?.settings?.adaptiveDifficulty===false)return 1;
 const history=Array.isArray(s?.gangs?.history)?s.gangs.history.slice(0,6):[];
 if(history.length<3)return 1;
 const wins=history.filter(x=>x.result==='won').length;
 const losses=history.filter(x=>x.result==='lost').length;
 if(wins>=4)return 1.08;
 if(losses>=3)return .92;
 return 1;
}
