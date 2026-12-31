import {COURSES} from '../content/catalogs/courses.js';
import {clamp} from '../core/constants.js';
import {spend} from './economy.js';
import {awardXp} from './progression.js';
import {activeHomeBuffs} from './property.js';
export function study(s,id){
 const c=COURSES.find(x=>x.id===id);if(!c)throw new Error('Course not found.');
 const progress=s.education.courses[id];
 if(c.requires?.some(required=>!s.education.courses[required]?.complete))throw new Error(`Complete ${c.requires.filter(required=>!s.education.courses[required]?.complete).map(required=>COURSES.find(x=>x.id===required)?.name||required).join(', ')} first.`);
 if(progress?.complete)throw new Error('You have already completed this course.');
 // Validate every resource before charging enrollment or creating progress.
 if(s.player.energy<c.energy)throw new Error(`You need ${c.energy} Energy for this study session. Rest first.`);
 const firstSession=!progress;
 if(firstSession&&(Number(s.player.cash)||0)<c.cost)throw new Error(`You need $${c.cost} to enroll in ${c.name}.`);
 if(firstSession&&c.cost>0)spend(s,c.cost,`${c.name} enrollment`);
 const current=progress||{sessions:0,complete:false};
 s.player.energy=Math.max(0,s.player.energy-c.energy);s.player.hunger=clamp(s.player.hunger-3);current.sessions++;
 const homeBuff=activeHomeBuffs(s);awardXp(s,Math.max(3,Math.round(c.xp/c.sessions*(1+((homeBuff.studyXp||0)+(homeBuff.intelligence||0)*2)/100))));
 if(current.sessions>=c.sessions){current.complete=true;current.perks=c.perks||{};const p=s.player.progression;p.intelligence+=c.intelligence;p.business+=c.business;p.technical+=c.technical||0;for(const [key,value] of Object.entries(c.perks||{}))if(key!=='gym')p[key]=(p[key]||0)+value;awardXp(s,Math.round(c.xp*(1+((homeBuff.studyXp||0)+(homeBuff.intelligence||0)*2)/100)));s.events.unshift({at:Date.now(),text:`Course completed: ${c.name}. Your abilities improved.`});}
 s.education.courses[id]=current;
 return current.complete?`Completed ${c.name}. Your skills have improved.`:`${c.name}: session ${current.sessions}/${c.sessions} complete.`;
}
