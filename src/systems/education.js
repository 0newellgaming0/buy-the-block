import {COURSES,DEGREES} from '../content/catalogs/courses.js';
import {clamp} from '../core/constants.js';
import {spend} from './economy.js';
import {awardXp} from './progression.js';
import {activeHomeBuffs} from './property.js';
export function getDegreeStatus(s,degree){const completed=(degree.courses||[]).filter(id=>s.education.courses?.[id]?.complete).length;const missing=(degree.courses||[]).filter(id=>!s.education.courses?.[id]?.complete);return {completed,total:degree.courses.length,missing,complete:missing.length===0,awarded:!!s.education.degrees?.[degree.id]?.awarded};}
export function study(s,id){
 const c=COURSES.find(x=>x.id===id);if(!c)throw new Error('Course not found.');
 const progress=s.education.courses[id];
 if(c.requires?.some(required=>!s.education.courses[required]?.complete))throw new Error(`Complete ${c.requires.filter(required=>!s.education.courses[required]?.complete).map(required=>COURSES.find(x=>x.id===required)?.name||required).join(', ')} first.`);
 if(progress?.complete)throw new Error('You have already completed this course.');
 if(s.player.energy<c.energy)throw new Error(`You need ${c.energy} Energy for this study session. Rest first.`);
 const firstSession=!progress;if(firstSession&&(Number(s.player.cash)||0)<c.cost)throw new Error(`You need $${c.cost} to enroll in ${c.name}.`);if(firstSession&&c.cost>0)spend(s,c.cost,`${c.name} enrollment`);
 const current=progress||{sessions:0,complete:false,enrolledAt:Date.now(),history:[]};s.player.energy=Math.max(0,s.player.energy-c.energy);s.player.hunger=clamp(s.player.hunger-3);current.sessions++;current.history.push({at:Date.now(),session:current.sessions});
 const homeBuff=activeHomeBuffs(s),multiplier=1+((homeBuff.studyXp||0)+(homeBuff.intelligence||0)*2)/100;awardXp(s,Math.max(3,Math.round(c.xp/c.sessions*multiplier)));
 if(current.sessions>=c.sessions){current.complete=true;current.completedAt=Date.now();current.perks=c.perks||{};const p=s.player.progression;for(const stat of ['intelligence','business','technical','influence','manualLabor','endurance'])p[stat]=(p[stat]||0)+(c[stat]||0);for(const [key,value] of Object.entries(c.perks||{}))if(key!=='gym')p[key]=(p[key]||0)+value;awardXp(s,Math.round(c.xp*multiplier));s.events.unshift({at:Date.now(),text:`Course completed: ${c.name}. Your abilities improved.`});}
 s.education.courses[id]=current;s.education.degrees=s.education.degrees||{};const awarded=[];for(const degree of DEGREES){const status=getDegreeStatus(s,degree);if(status.complete&&!s.education.degrees[degree.id]?.awarded){const reward=degree.reward;s.education.degrees[degree.id]={awarded:true,awardedAt:Date.now(),qualification:reward.qualification};s.player.cash+=reward.cash||0;s.player.progression.skillPoints=(s.player.progression.skillPoints||0)+(reward.skillPoints||0);s.player.progression.streetRep=Math.min(100,(s.player.progression.streetRep||0)+(reward.rep||0));awardXp(s,reward.xp||0);s.events.unshift({at:Date.now(),text:`Degree awarded: ${degree.name}. +${reward.xp} XP, $${reward.cash}, ${reward.skillPoints} skill points.`});awarded.push(degree.name);}}
 return awarded.length?`Completed ${c.name}. Degree awarded: ${awarded.join(', ')}.`:current.complete?`Completed ${c.name}. Your skills and qualifications improved.`:`${c.name}: study day ${current.sessions}/${c.sessions} complete.`;
}
