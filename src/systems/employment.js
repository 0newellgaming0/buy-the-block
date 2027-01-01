import {syncGangJobEligibility} from './relationships.js';
import {earn} from './economy.js';
import {clamp} from '../core/constants.js';
import {JOBS} from '../content/catalogs/jobs.js';

const RANKS=[
 {name:'Trainee',shifts:0,statLevel:1,pay:1},
 {name:'Associate',shifts:3,statLevel:3,pay:1.12},
 {name:'Senior Associate',shifts:8,statLevel:6,pay:1.25},
 {name:'Shift Lead',shifts:15,statLevel:10,pay:1.42},
 {name:'Manager',shifts:25,statLevel:15,pay:1.65}
];
const STAT_KEYS=['intelligence','manualLabor','endurance'];
const ensureJobProgress=s=>{s.jobProgress||={points:0,totalShifts:0,perks:[],passiveXp:{intelligence:0,manualLabor:0,endurance:0}};s.jobProgress.perks=Array.isArray(s.jobProgress.perks)?s.jobProgress.perks:[];s.jobProgress.passiveXp={intelligence:0,manualLabor:0,endurance:0,...(s.jobProgress.passiveXp||{})};return s.jobProgress;};
const buffTotals=job=>{const total={shiftPayBonus:0,energyCostReduction:0,passiveIncomeBonus:0,passiveStatXpBonus:0};for(const active of job?.activeBuffs||[])for(const [key,value] of Object.entries(active.effect||{}))if(key in total)total[key]+=Math.max(0,Number(value)||0);return total;};
export function employmentBuffs(s){return buffTotals(s.job);}
function rankFor(s,job){const shifts=Number(job.shiftsWorked)||0,stats=s.player.progression||{};const stat=Math.max(...STAT_KEYS.map(key=>Number(stats[key])||1));let rank=0;for(let i=1;i<RANKS.length;i++)if(shifts>=RANKS[i].shifts||stat>=RANKS[i].statLevel)rank=i;return rank;}
function applyPromotion(s){const job=s.job;if(!job?.employed)return '';const next=rankFor(s,job);if(next<=(Number(job.rank)||0))return '';job.rank=next;job.rankName=RANKS[next].name;const message=`Promotion: ${job.rankName}! Your pay multiplier increased.`;s.events.unshift({at:Date.now(),text:`Promoted to ${job.rankName} at ${job.title}.`});return message;}
export function getHired(s,jobId='retail_associate'){
 if(s.job?.employed)throw new Error('You already have a job.');
 const job=JOBS.find(x=>x.id===jobId);if(!job)throw new Error('That job is not available.');
 if(s.player.progression.level<job.minLevel)throw new Error(`Reach level ${job.minLevel} to qualify for this job.`);
 const stats=s.player.progression;if(job.requires&&Object.entries(job.requires).some(([key,value])=>(stats[key]||0)<value))throw new Error('Your working stats do not meet this position’s requirements.');
 s.job={...job,employed:true,shiftsWorked:0,experience:0,rank:0,rankName:'Trainee',activeBuffs:[],lastAccruedAt:Date.now(),passiveIncomeRemainder:0};
 ensureJobProgress(s);s.objective=`Build your career at ${job.employer}, earn passive income and develop your working stats.`;
 s.events.unshift({at:Date.now(),text:`You were hired as a ${job.title} at ${job.employer}.`});syncGangJobEligibility(s);
 return `You got the ${job.title} position at ${job.employer}. Your career income and skill growth are now active.`;
}
export function accrueEmployment(s,now=Date.now()){
 const job=s.job;if(!job?.employed)return 0;
 if(!Number.isFinite(Number(job.lastAccruedAt))||Number(job.lastAccruedAt)<=0){job.lastAccruedAt=now;return 0;}
 const elapsed=Math.max(0,Math.min(24*60*60*1000,now-Number(job.lastAccruedAt)));job.lastAccruedAt=now;if(!elapsed)return 0;
 const buffs=buffTotals(job),hours=elapsed/3600000;
 job.passiveIncomeRemainder=(Number(job.passiveIncomeRemainder)||0)+(Number(job.passiveIncomePerHour)||0)*hours*(1+buffs.passiveIncomeBonus/100);
 const income=Math.floor(job.passiveIncomeRemainder);job.passiveIncomeRemainder-=income;if(income>0)earn(s,income,`${job.employer||job.title} passive employment income`);
 const progress=ensureJobProgress(s),rates={intelligence:1,manualLabor:1,endurance:1,...(job.passiveStatXpPerHour||{})};
 for(const key of STAT_KEYS){const amount=Math.max(0,Number(rates[key])||0)*hours*(1+buffs.passiveStatXpBonus/100);progress.passiveXp[key]=(Number(progress.passiveXp[key])||0)+amount;while(progress.passiveXp[key]>=100){progress.passiveXp[key]-=100;s.player.progression[key]=(Number(s.player.progression[key])||1)+1;}}
 const promotion=applyPromotion(s);if(promotion)s.events.unshift({at:now,text:promotion});
 return income;
}
export function workShift(s){
 if(!s.job?.employed)throw new Error('Get hired before working a shift.');
 const job=s.job,buffs=buffTotals(job),energyCost=Math.max(5,Math.ceil((Number(job.energy)||20)*(1-buffs.energyCostReduction/100)));
 if(s.player.energy<energyCost)throw new Error(`You need ${energyCost} energy to work this shift. Rest first.`);
 if(s.player.hunger<10)throw new Error('You are too hungry to work safely. Get a meal first.');
 const rank=RANKS[job.rank||0]||RANKS[0],bonus=Math.floor((Number(job.experience)||0)/5)*(job.experienceBonus||5);
 const wage=Math.round(((job.wage+bonus)*(1+buffs.shiftPayBonus/100))*rank.pay),paid=earn(s,wage,`${job.title} shift`);
 s.player.energy=Math.max(0,s.player.energy-energyCost);s.player.hunger=clamp(s.player.hunger-(job.hunger||15));
 job.shiftsWorked=(job.shiftsWorked||0)+1;job.experience=(job.experience||0)+1;
 const progress=ensureJobProgress(s);progress.points++;progress.totalShifts++;
 const gains=job.gains||{manualLabor:1,endurance:1};
 for(const [key,value] of Object.entries(gains)){if(['strength','defense','speed','dexterity'].includes(key))s.player[key]=(s.player[key]||1)+Math.max(0,Number(value)||0);else s.player.progression[key]=(s.player.progression[key]||1)+Math.max(0,Number(value)||0);}
 s.flags.firstShift=true;syncGangJobEligibility(s);
 const promotion=applyPromotion(s);
 return `Shift complete at ${job.employer}. You earned $${paid}, spent ${energyCost} energy, gained ${Object.entries(gains).map(([key,value])=>`+${value} ${key}`).join(', ')} and +1 job point.${promotion?' '+promotion:''}`;
}
export function spendJobPoints(s,perkId){
 if(!s.job?.employed)throw new Error('You need an active job to spend job points.');
 const progress=ensureJobProgress(s),perk=(s.job.perks||[]).find(x=>x.id===perkId);
 if(!perk)throw new Error('That career buff is not available for your current position.');
 if(progress.points<5)throw new Error('You need 5 job points.');
 if(progress.perks.includes(perkId))throw new Error('You already claimed this career buff.');
 progress.points-=5;progress.perks.push(perkId);s.job.activeBuffs||=[];s.job.activeBuffs.push({id:perk.id,name:perk.name,description:perk.description,effect:{...perk.effect}});
 return `Unlocked ${perk.name}. ${perk.description}`;
}
export function quitJob(s){
 if(!s.job?.employed)throw new Error('You do not have a job.');
 accrueEmployment(s);const title=s.job.title;s.job=null;syncGangJobEligibility(s);
 return `You left ${title}. Your earned working stats, cash and job-point balance remain.`;
}
export function jobRanks(){return RANKS.map(x=>({...x}));}
