import {CHARACTER_CLASSES} from './resources.js';
import {renamePlayer} from './profile.js';
import {DIFFICULTY_PRESETS} from './difficulty.js';

export const STARTING_SKILLS=Object.freeze(['intelligence','business','technical','influence','manualLabor','endurance']);
export const STARTING_SKILL_POINTS=10;
export const MAX_SKILL_POINTS_PER_SKILL=5;
export const STARTING_TRAITS=Object.freeze([
 {id:'quick_learner',name:'Quick Learner',icon:'📚',description:'Learns from every shift and assignment. Earns 8% more XP.',skill:'intelligence',bonus:2,buffs:{xp:1.08}},
 {id:'street_smart',name:'Street Smart',icon:'🧭',description:'Reads people, avoids unnecessary attention and builds respect faster. Reputation +10%; heat gained −10%.',skill:'influence',bonus:2,buffs:{reputation:1.10,heat:0.90}},
 {id:'business_minded',name:'Business Minded',icon:'💼',description:'Recognizes value and negotiates better returns. Paid income +8%.',skill:'business',bonus:2,buffs:{income:1.08}},
 {id:'hands_on',name:'Hands-On',icon:'🛠️',description:'Works efficiently with tools, stock and practical assignments. Mission rewards +6%.',skill:'manualLabor',bonus:2,buffs:{missionReward:1.06}},
 {id:'technical_eye',name:'Technical Eye',icon:'🔧',description:'Spots faults early and handles complex tasks with fewer complications. Mission risk −10%.',skill:'technical',bonus:2,buffs:{missionRisk:0.10}},
 {id:'hardy',name:'Hardy',icon:'💪',description:'Stays composed under pressure and absorbs less damage in fights. Incoming damage −12%.',skill:'endurance',bonus:2,buffs:{gangDefense:0.88}}
]);
const cleanSkills=skills=>Object.fromEntries(STARTING_SKILLS.map(k=>[k,Math.max(0,Math.min(MAX_SKILL_POINTS_PER_SKILL,Math.floor(Number(skills?.[k])||0)))]));
export function updateCharacterDraft(s,patch={}){
 const current=s.player.characterCreation?.draft||{};
 const next={...current,...patch,skills:cleanSkills({...current.skills,...(patch.skills||{})})};
 if(patch.skills){const total=Object.values(next.skills).reduce((a,b)=>a+b,0);if(total>STARTING_SKILL_POINTS)throw new Error(`Starting skills use ${total} points. The limit is ${STARTING_SKILL_POINTS}.`)}
 if(next.name!==undefined)next.name=String(next.name).replace(/\s+/g,' ').slice(0,24);
 if(next.characterClass&&!Object.hasOwn(CHARACTER_CLASSES,next.characterClass))throw new Error('Choose a valid character type.');
 if(next.trait&&!STARTING_TRAITS.some(t=>t.id===next.trait))throw new Error('Choose a valid character trait.');
 if(next.difficulty&&!Object.hasOwn(DIFFICULTY_PRESETS,next.difficulty))throw new Error('Choose Easy, Medium or Hard.');
 s.player.characterCreation={...(s.player.characterCreation||{}),complete:false,step:Math.max(1,Math.min(3,Number(patch.step)||s.player.characterCreation?.step||1)),draft:next};
 return 'Character creation progress saved.';
}
export function createCharacter(s){
 const d=s.player.characterCreation?.draft||{};
 const name=String(d.name||'').trim().replace(/\s+/g,' ');
 if(!name||name.length>24)throw new Error('Enter a character name (24 characters maximum).');
 if(!Object.hasOwn(CHARACTER_CLASSES,d.characterClass))throw new Error('Choose your character type.');
 const trait=STARTING_TRAITS.find(t=>t.id===d.trait);if(!trait)throw new Error('Choose one starting trait.');
 if(!Object.hasOwn(DIFFICULTY_PRESETS,d.difficulty))throw new Error('Choose a difficulty.');
 const skills=cleanSkills(d.skills);const total=Object.values(skills).reduce((a,b)=>a+b,0);if(total!==STARTING_SKILL_POINTS)throw new Error(`Allocate all ${STARTING_SKILL_POINTS} starting skill points before continuing. You have allocated ${total}.`);
 renamePlayer(s,name);s.player.characterClass=d.characterClass;s.player.characterClassChosen=true;const starter=CHARACTER_CLASSES[d.characterClass].starterStats||{attack:10,defense:10,speed:10};s.player.strength=starter.attack;s.player.defense=starter.defense;s.player.speed=starter.speed;s.player.traits=[trait.id];s.player.creationSkills=skills;s.player.difficulty=d.difficulty;
 for(const key of STARTING_SKILLS)s.player.progression[key]=(Number(s.player.progression[key])||1)+skills[key];
 s.player.progression[trait.skill]=(Number(s.player.progression[trait.skill])||1)+trait.bonus;
 s.player.characterCreation={complete:true,step:3,draft:{...d,name,skills}};
 s.events.unshift({at:Date.now(),text:`${name} arrived in The Bottom as a ${CHARACTER_CLASSES[d.characterClass].name}. Difficulty: ${DIFFICULTY_PRESETS[d.difficulty].name}.`});
 return `${name} is ready. ${CHARACTER_CLASSES[d.characterClass].name}, ${trait.name}, ${DIFFICULTY_PRESETS[d.difficulty].name} difficulty.`;
}
