import {DISTRICTS,VEHICLES as VEHICLE_CATALOG} from '../content/catalogs/rpg.js';
import {LOCATIONS as CITY_LOCATIONS} from '../content/catalogs/mission-pack.js';
import {LOCATIONS as WORLD_LOCATIONS} from '../content/catalogs/locations.js';
import {earn,spend} from './economy.js';
import {equipmentBonuses,addInventoryCopy,removeInventoryCopy} from './inventory.js';
import {ITEMS as CATALOG_ITEMS, WEAPONS as CATALOG_WEAPONS} from '../content/catalogs/rpg.js';
import {chooseNpcResponse,recordPlayerTactic} from './npc-director.js';
import {adaptiveChallengeMultiplier} from './difficulty.js';
const CATALOG_GEAR=[...CATALOG_ITEMS,...CATALOG_WEAPONS];
import {characterMultiplier,characterReduction} from './character-bonuses.js';
import {GANG_RELATIONSHIP_RULES} from '../content/catalogs/gang-progression.js';
import {adjustGangRelationship, gangRankFor, attachGangMemberToCrew} from './relationships.js';
import {GANG_EVENT_DEFINITIONS} from '../content/catalogs/gang-progression.js';
import {recordMilestoneProgress,ensureMilestones} from './milestones.js';
import {awardXp,addReputation,addHeat} from './progression.js';
import {activeHomeBuffs} from './property.js';

export const FIGHTER_ROLES = [
 {id:'gangster',name:'Gangster',icon:'SHADE',cost:180,attack:13,defense:10,speed:8,morale:12,description:'A balanced street fighter who can hold a line.'},
 {id:'thief',name:'Thief',icon:'SCOUT',cost:150,attack:9,defense:6,speed:16,morale:9,description:'Fast, evasive and useful for flanking rival crews.'},
 {id:'thug',name:'Thug',icon:'BRAWLER',cost:220,attack:15,defense:15,speed:5,morale:14,description:'A durable bruiser who absorbs pressure.'},
 {id:'enforcer',name:'Enforcer',icon:'GUARD',cost:340,attack:17,defense:19,speed:4,morale:16,description:'A disciplined heavy who anchors a district push.'},
 {id:'lookout',name:'Lookout',icon:'LOOKOUT',cost:130,attack:6,defense:8,speed:13,morale:10,description:'Spots openings and improves the crew’s tactical edge.'},
 {id:'brawler',name:'Brawler',icon:'STRIKE',cost:260,attack:19,defense:9,speed:7,morale:11,description:'An aggressive close-range specialist.'}
];
export const RIVAL_GANGS = [
 {id:'vale-crew',name:'Vale Crew',leader:'Rico Vale',style:'organized operators',districts:['Market Row'],strength:30,rep:10},
 {id:'yard-dogs',name:'Yard Dogs',leader:'Mack Dorsey',style:'hard-hitting yard regulars',districts:['Rail Yards'],strength:38,rep:16},
 {id:'uptown-set',name:'Uptown Set',leader:'Celeste Cross',style:'connected nightlife crew',districts:['Uptown'],strength:48,rep:24},
 {id:'river-kings',name:'River Kings',leader:'Dre Mercer',style:'waterfront power brokers',districts:['Riverfront'],strength:58,rep:32},
 {id:'cutthroats',name:'Cutthroats',leader:'Tone Briggs',style:'territorial neighborhood bruisers',districts:['The Cut'],strength:34,rep:18},
 {id:'eastside-union',name:'Eastside Union',leader:'Nolan Graves',style:'disciplined neighborhood organization',districts:['The Bottom'],strength:42,rep:20},
 {id:'iron-circle',name:'Iron Circle',leader:'Viktor Shaw',style:'industrial property holders',districts:['Rail Yards'],strength:62,rep:38},
 {id:'night-circuit',name:'Night Circuit',leader:'Sable Monroe',style:'nightlife and waterfront operators',districts:['Uptown','Riverfront'],strength:70,rep:45}
];
const ensureGang = s => {s.gangs ||= {name:'',formed:false,roster:[],districts:[],battle:null,history:[],respect:0};s.gangs.roster ||= [];for(const member of s.gangs.roster)normalizeCrewHealth(member);ensureCrewRosterNames(s.gangs);return s.gangs};
const role = id => FIGHTER_ROLES.find(x=>x.id===id);
export function updateGangMemberRecovery(s){const g=ensureGang(s);return g.roster.filter(m=>Number(m.currentHealth??m.health??100)<Number(m.maxHealth||100));}
export function rollFightLoot(random=Math.random){return Math.round(1000+Math.max(0,Math.min(1,Number(random())||0))*24000);}
const chargeFightAction=s=>{if((Number(s.player.energy)||0)<1)throw new Error('You need 1 Energy for this fight action.');s.player.energy-=1;};
const district = id => DISTRICTS.find(x=>x.id===id||x.name===id);
const rivalFor = name => RIVAL_GANGS.find(g=>g.districts.includes(name)) || RIVAL_GANGS[0];
const playerClassBonus = s => ({runner:{attack:1,defense:2,speed:8},fighter:{attack:7,defense:6,speed:1},hustler:{attack:2,defense:2,speed:3},fixer:{attack:2,defense:4,speed:3},broker:{attack:1,defense:2,speed:3},technician:{attack:4,defense:4,speed:2},enforcer:{attack:7,defense:9,speed:0},scout:{attack:2,defense:2,speed:10}}[s.player.characterClass]||{attack:0,defense:0,speed:0});
function normalizeCrewHealth(member,now=Date.now()){const max=Math.max(1,Number(member.maxHealth)||Number(member.health)||100);let current=Math.max(0,Math.min(max,Number(member.currentHealth??member.health??max)));const last=Number(member.healthUpdatedAt)||now,elapsed=Math.max(0,Math.min(30*24*60*60*1000,now-last)),total=Math.max(0,Number(member.healthRemainderMs)||0)+elapsed,gained=Math.floor(total/30000);current=Math.min(max,current+gained);member.healthRemainderMs=current>=max?0:total%30000;member.healthUpdatedAt=now;member.maxHealth=max;member.currentHealth=current;member.health=current;member.condition=Math.round(current/max*100);member.hospitalized=current<10;if(current<10){member.status='hospitalized';member.hospitalizedAt=Number(member.hospitalizedAt)||now;member.hospitalBill=Math.max(75,Math.round((max-current)*5));}else if(current<max){member.status='recovering';member.hospitalized=false;}else{member.status='available';member.hospitalized=false;member.hospitalBill=0;}return member;}
function damageCrewMember(member,amount){normalizeCrewHealth(member);const damage=Math.max(0,Math.round(Number(amount)||0));member.currentHealth=Math.max(0,member.currentHealth-damage);member.health=member.currentHealth;member.condition=Math.round(member.currentHealth/member.maxHealth*100);member.healthUpdatedAt=Date.now();member.healthRemainderMs=0;if(member.currentHealth<10){member.currentHealth=Math.max(0,member.currentHealth);member.health=member.currentHealth;member.hospitalized=true;member.status='hospitalized';member.hospitalizedAt=Date.now();member.hospitalBill=Math.max(75,Math.round(member.maxHealth*5));}return damage;}
const squad = g => g.roster.map(member=>{normalizeCrewHealth(member);const base=role(member.role);if(!base||member.currentHealth<=0||member.hospitalized||member.status==='hospitalized')return null;const active=(member.activeTraining||[]).filter(x=>x.expiresAt>Date.now()).reduce((a,x)=>{for(const [k,v] of Object.entries(x.effects||{}))a[k]=(a[k]||0)+v;return a;},{attack:0,defense:0,speed:0});return {...base,...member,attack:(member.attack??base.attack)+active.attack,defense:(member.defense??base.defense)+active.defense,speed:(member.speed??base.speed)+active.speed};}).filter(Boolean).slice(0,6);
function recordFighterCombat(s,members,{type,opponent,tactic,round,damageDealt=0,damageTaken=0,result='engaged'}){for(const fighter of members||[]){const member=(s.gangs?.roster||[]).find(x=>x.id===fighter.id);if(!member)continue;member.combatHistory||=[];member.combatStats||={bouts:0,wins:0,losses:0,rounds:0,damageDealt:0,damageTaken:0};const stats=member.combatStats;stats.rounds++;stats.damageDealt+=Math.max(0,Number(damageDealt)||0);stats.damageTaken+=Math.max(0,Number(damageTaken)||0);if(result==='win'||result==='loss'){stats.bouts++;if(result==='win')stats.wins++;else stats.losses++;}const summary=`${type} vs ${opponent}: ${tactic} · dealt ${damageDealt} crew damage · took ${damageTaken} crew damage · ${result==='engaged'?'round complete':result}.`;member.combatHistory.unshift({at:Date.now(),type,opponent,tactic,round,damageDealt,damageTaken,result,summary});member.combatHistory=member.combatHistory.slice(0,100);}}
export function formGang(s,name='Block Union'){
 const g=ensureGang(s);if(g.formed)throw new Error('You already lead a gang.');
 if(s.player.progression.level<2)throw new Error('Reach Level 2 to form your gang.');
 g.name=String(name||'Block Union').trim().slice(0,24)||'Block Union';g.formed=true;g.respect=10;if(!g.districts.includes('The Bottom'))g.districts.push('The Bottom');
 s.events.unshift({at:Date.now(),text:`You formed ${g.name}. Recruit a crew before challenging a district.`});return `${g.name} is formed. Recruit fighters to build your roster.`;
}
export function renameGang(s,name){const g=ensureGang(s);if(!g.formed)throw new Error('Form your gang before renaming it.');const next=String(name||'').trim().replace(/\s+/g,' ').slice(0,24);if(!next)throw new Error('Enter a gang name (24 characters maximum).');const previous=g.name;g.name=next;s.events.unshift({at:Date.now(),text:`Your gang changed its name from ${previous} to ${next}.`});return `Gang renamed to ${next}.`;}
export function recruitFighter(s,id){
 const g=ensureGang(s);if(!g.formed)throw new Error('Form your gang before recruiting fighters.');
 const r=role(id);if(!r)throw new Error('Fighter role not found.');if(g.roster.length>=6)throw new Error('Your active roster is full (6 fighters).');
 ensureMilestones(s);spend(s,r.cost,`Recruit ${r.name}`);const memberId=`crew-${id}-${Date.now()}-${g.roster.length}`;const member={id:memberId,name:stableNameFor(memberId,new Set(g.roster.map(x=>String(x.name||'').toLowerCase()))),personality:['loyal','ambitious','quiet','outspoken','disciplined','reckless'][Math.floor(Math.random()*6)],backstory:`A local ${r.name.toLowerCase()} with personal ambitions and ties to ${g.name}.`,role:id,archetype:r.name,rank:1,level:1,xp:0,skillPoints:0,experience:0,health:100,maxHealth:100,currentHealth:100,condition:100,hospitalized:false,status:'available',healthUpdatedAt:Date.now(),healthRemainderMs:0,attack:r.attack,defense:r.defense,speed:r.speed,equipment:{},underlings:[],activeTraining:[]};g.roster.push(member);recordMilestoneProgress(s,'gangstersHired',1);
 return `${member.name} joined ${g.name} as a ${r.name.toLowerCase()}.`;
}
export function startGangBattle(s,districtId){
 if(s.player.hospitalized||s.player.health<10)throw new Error('You are in the hospital. Recover to at least 10 health before starting another encounter.');
 const g=ensureGang(s);if(!g.formed)throw new Error('Form your gang before challenging a district.');if(g.battle)throw new Error('Finish or retreat from your current district battle first.');
 if(squad(g).length<2)throw new Error('You need at least two healthy, available fighters before starting a district battle. Recover injured members or recruit replacements.');
 const d=district(districtId);if(!d)throw new Error('District not found.');if(s.player.progression.level<d.unlockLevel||s.player.progression.streetRep<d.unlockRep)throw new Error(`This district requires Level ${d.unlockLevel} and ${d.unlockRep} street reputation.`);
 if(g.districts.includes(d.name))throw new Error('Your gang already controls this district.');chargeFightAction(s);
 const rival=rivalFor(d.name);const difficulty=Math.max(1,d.risk||1);const rivalStrength=(rival.strength+difficulty*5+Math.max(0,s.player.progression.level-1)*2)*adaptiveChallengeMultiplier(s);
 g.battle={district:d.name,rivalId:rival.id,rivalName:rival.name,leader:rival.leader,round:0,score:0,enemyMorale:100,enemyStrength:rivalStrength,playerHealth:100,startedAt:Date.now(),playerTactics:[],npcResponses:[],log:[`Your crew challenged ${rival.name} for control of ${d.name}.`]};
 return `The fight for ${d.name} has started. Choose a tactic for each round.`;
}
export function fightGangRound(s,tactic='balanced',random=Math.random){
 const g=ensureGang(s),b=g.battle;if(!b)throw new Error('There is no active district battle.');if(!['attack','defend','flank','rally'].includes(tactic))throw new Error('Choose a valid battle tactic.');if(s.player.hospitalized||s.player.health<10)throw new Error('You are in the hospital and cannot continue fighting.');
 const units=squad(g);if(!units.length)throw new Error('Your gang has no available fighters.');
 chargeFightAction(s);
 const cls=playerClassBonus(s),gear=equipmentBonuses(s),home=activeHomeBuffs(s);const gearBonus=Object.keys(s.inventory?.equipped||{}).length*2+gear.combat;
 const crewMorale=units.reduce((n,u)=>n+u.morale,0);const crewSpeed=units.reduce((n,u)=>n+(Number(u.speed)||0),0)/Math.max(1,units.length);const vehicleSpeed=units.reduce((n,u)=>n+(Number(u.vehicleRecord?.speed)||0),0)/Math.max(1,units.length);const playerSpeed=Math.max(0,Number(s.player.speed)||0)+Math.max(0,Number(cls.speed)||0);const speedEdge=playerSpeed*.55+crewSpeed*.45+vehicleSpeed*.75;const memberGear=units.reduce((tot,member)=>{for(const id of Object.values(member.equipment||{})){const found=CATALOG_GEAR.find(x=>x.id===id);if(found){tot.attack+=found.bonus?.combat||0;tot.defense+=found.bonus?.defense||0;}}return tot;},{attack:0,defense:0});const base=units.reduce((n,u)=>n+u.attack+u.defense*.35+u.speed*.2,0)+crewMorale*.12+(s.player.strength+(home.strength||0))*1.4+(s.player.defense+(home.defense||0))*.6+cls.attack+gearBonus+memberGear.attack+memberGear.defense*.35+speedEdge*.45;
 const lookout=units.some(u=>u.id==='lookout');const tacticBonus={attack:1.22,defend:1.03,flank:lookout?1.3:1.16,rally:1.08}[tactic];
 const classTactic=s.player.characterClass==='runner'&&tactic==='flank'?1.12:s.player.characterClass==='fighter'&&tactic==='attack'?1.1:s.player.characterClass==='hustler'&&tactic==='rally'?1.15:1;
 const roll=.86+Math.max(0,Math.min(1,Number(random())||0))*.30;const power=base*tacticBonus*classTactic*roll*characterMultiplier(s,'gangAttack');
 const ai=chooseNpcResponse(b.playerTactics,tactic);b.playerTactics=recordPlayerTactic(b.playerTactics,tactic);b.npcResponses=[...(b.npcResponses||[]),ai.counter].slice(-6);const enemy=b.enemyStrength*(.84+Math.max(0,Math.min(1,Number(random())||0))*.32)*(1+ai.adaptation);const margin=power-enemy;
 const dealt=Math.max(8,Math.round((margin+18)*.72));const speedMitigation=Math.max(.72,1-speedEdge/180);const incoming=Math.max(3,Math.round((enemy-power*.42)*(tactic==='defend'?.38:tactic==='rally'?.72:.9)*speedMitigation-cls.defense*.7-gear.defense-memberGear.defense-(tactic==='flank'?speedEdge*.2:0)));const reducedIncoming=Math.max(1,Math.round(incoming*(1-characterReduction(s,'gangDefense'))));
 b.round++;b.score=Math.min(100,b.score+Math.max(10,Math.round(power/(b.enemyStrength+1)*34)));b.enemyMorale=Math.max(0,b.enemyMorale-dealt);b.playerHealth=Math.max(0,b.playerHealth-reducedIncoming);const crewTarget=units[(b.round-1)%units.length];const liveTarget=(g.roster||[]).find(x=>x.id===crewTarget.id);if(liveTarget)damageCrewMember(liveTarget,reducedIncoming);
 const tacticLabel={attack:'pushed hard',defend:'held formation',flank:'sent the fast crew around the side',rally:'rallied the crew'}[tactic];
 b.log.unshift(`Round ${b.round}: Your crew ${tacticLabel}. ${b.rivalName} read your pattern and ${ai.counter==='defend'?'tightened its defense':ai.counter==='flank'?'shifted to cover the sides':ai.counter==='attack'?'pressed the opening':'held position'}. Rival morale −${dealt}; ${crewTarget.name} takes ${reducedIncoming} damage (${liveTarget?.currentHealth??crewTarget.currentHealth}/${liveTarget?.maxHealth??crewTarget.maxHealth} health).`);
 const won=b.score>=100||b.enemyMorale<=0;const lost=b.playerHealth<=0||b.round>=5&&!won||squad(g).length===0;recordFighterCombat(s,units,{type:'district battle',opponent:b.rivalName,tactic,round:b.round,damageDealt:Math.round(dealt/Math.max(1,units.length)),damageTaken:Math.round(reducedIncoming/Math.max(1,units.length)),result:won?'win':lost?'loss':'engaged'});
 if(won){g.districts.push(b.district);g.respect+=20+(district(b.district)?.risk||1)*5;const loot= rollFightLoot(Math.random),cash=earn(s,loot,`District battle loot: ${b.district}`);recordMilestoneProgress(s,'fightsWon',1);addReputation(s,5);awardXp(s,45);awardCrewXp(s,45,units);g.history.unshift({district:b.district,result:'won',at:Date.now(),rival:b.rivalName});b.log.unshift(`VICTORY: ${g.name} took control of ${b.district}. District income and reputation opportunities are now unlocked. You earned ${cash}.`);g.battle=null;return `Victory! ${g.name} now controls ${b.district}. You recovered ${cash.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})} in loot.`}
 if(lost){b.log.unshift(`DEFEAT: ${b.rivalName} held ${b.district}. Your crew must regroup before another push.`);g.history.unshift({district:b.district,result:'lost',at:Date.now(),rival:b.rivalName});g.battle=null;return `Defeat. ${b.rivalName} held ${b.district}. Recruit and train before trying again.`}
 return `Round ${b.round}: ${b.district} battle continues. Territory progress ${b.score}%, rival morale ${b.enemyMorale}%.`;
}
export function retreatGangBattle(s){const g=ensureGang(s);if(!g.battle)throw new Error('There is no active district battle.');const b=g.battle;g.history.unshift({district:b.district,result:'retreated',at:Date.now(),rival:b.rivalName});g.battle=null;return `Your crew withdrew from ${b.district}. The rival gang keeps control.`}

// Persistent single-player hierarchy campaign. Each opponent is a career-unique
// character and each encounter requires several weakening rounds before defeat.
const MEMBER_FIRST=['Darius','Malik','Andre','Trevon','Jalen','Kendrick','Marquis','DeShawn','Terrence','Isaiah','Rashad','Corey','Javon','Antoine','Kareem','Lamar'];
const MEMBER_LAST=['Cole','Bennett','Hayes','Turner','Brooks','Reed','Carter','Price','Foster','Grant','Wells','Parker','Dixon','Morris','Banks','Porter'];
const MEMBER_ARCHETYPES=[{name:'Corner Regular',attack:18,defense:16,health:90},{name:'Block Runner',attack:22,defense:13,health:82},{name:'Street Bruiser',attack:26,defense:23,health:115},{name:'Brawler',attack:24,defense:18,health:105},{name:'Crew Veteran',attack:31,defense:28,health:135},{name:'Territory Guard',attack:35,defense:34,health:155}];
const GENERIC_FIGHTER_NAMES=new Set([...FIGHTER_ROLES.flatMap(x=>[x.id.toLowerCase(),x.name.toLowerCase()]),...MEMBER_ARCHETYPES.map(x=>x.name.toLowerCase()),'boxer','brawler','fighter','gang member','street fighter']);
function stableNameFor(id,used){
 let hash=0;for(const char of String(id||'crew'))hash=(hash*31+char.charCodeAt(0))>>>0;
 for(let attempt=0;attempt<MEMBER_FIRST.length*MEMBER_LAST.length;attempt++){
  const first=MEMBER_FIRST[(hash+attempt)%MEMBER_FIRST.length];
  const last=MEMBER_LAST[(Math.floor(hash/7)+attempt*5)%MEMBER_LAST.length];
  const candidate=`${first} ${last}`;
  if(!used.has(candidate.toLowerCase()))return candidate;
 }
 return `Crew Member ${String(id||'').slice(-6)||used.size+1}`;
}
function ensureCrewRosterNames(g){
 const used=new Set();
 for(const member of g.roster||[]){
  const current=String(member.name||'').trim().replace(/\s+·\s+.+$/,'');
  if(!current||GENERIC_FIGHTER_NAMES.has(current.toLowerCase())||used.has(current.toLowerCase()))member.name=stableNameFor(member.id,used);
  else member.name=current;
  used.add(member.name.toLowerCase());
 }
}
const HIERARCHY_STEPS=['Scope','Pressure','Challenge'];
const makeLocations=(gang,usedCityLocations=new Set())=>Array.from({length:2},(_,i)=>{const pool=CITY_LOCATIONS.filter(x=>!usedCityLocations.has(x.id));const source=pool[Math.floor(Math.random()*pool.length)]||null;if(source)usedCityLocations.add(source.id);const districtName=source?.district||gang.districts[i%gang.districts.length]||'The Bottom';return {id:`${gang.id}-spot-${i+1}`,cityId:source?.cityId||WORLD_LOCATIONS[0]?.cityId||'newell-metro',sourceLocationId:source?.id||null,name:source?.name||`${gang.name} Territory ${i+1}`,district:districtName,property:{type:source?.type|| (i?'operational yard':'territory base'),condition:100,income:35+gang.strength*2,level:1}};});
export function ensureGangCampaign(s){
 const g=ensureGang(s);g.campaign||={focus:'any',active:null,factions:{},history:[],totalStreetDefeats:0,nextPersonNumber:1};
 const c=g.campaign;c.nextPersonNumber=Math.max(1,Number(c.nextPersonNumber)||1);c.factions||={};c.history||=[];
 const world=s.careerWorld||(s.careerWorld={usedMissionKeys:[],usedLocations:[],usedPeople:[],people:{},generatedLocations:[],nextPersonId:1,nextLocationId:1});world.usedLocations||=[];
 if(!Array.isArray(c.gangOrder)||new Set(c.gangOrder).size!==RIVAL_GANGS.length||RIVAL_GANGS.some(r=>!c.gangOrder.includes(r.id))){c.gangOrder=RIVAL_GANGS.map(r=>r.id);for(let i=c.gangOrder.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c.gangOrder[i],c.gangOrder[j]]=[c.gangOrder[j],c.gangOrder[i]];}}
 const usedCityLocations=new Set([...world.usedLocations,...Object.values(c.factions).flatMap(f=>(f.locations||[]).map(x=>x.sourceLocationId).filter(Boolean))]);
 for(const rival of RIVAL_GANGS){
  const old=c.factions[rival.id]||{},locations=old.locations||makeLocations(rival,usedCityLocations),boss=old.boss||{name:rival.leader,stage:0,challengeStage:0,territoryWeakening:0,health:9000+rival.strength*150,defeated:false};
  boss.challengeStage=Math.max(0,Number(boss.challengeStage??boss.stage)||0);
  if(!boss.defeated)boss.health=Math.max(Number(boss.health)||0,9000+rival.strength*150-boss.challengeStage*850);
  c.factions[rival.id]={...old,streetDefeats:Math.max(0,Number(old.streetDefeats)||0),nextMember:Math.max(1,Number(old.nextMember)||1),memberRoster:Array.isArray(old.memberRoster)?old.memberRoster:[],locations:locations.map((loc,i)=>({...loc,property:{type:'gang property',condition:100,income:35+rival.strength*2,level:1,...(loc.property||{})},lieutenant:loc.lieutenant||{name:`${['Silas','Monroe','Keisha','Damon','Tasha','Leon'][i%6]} ${MEMBER_LAST[(i+rival.strength)%MEMBER_LAST.length]} · LT-${rival.id.toUpperCase()}-${i+1}`,stage:0,health:300+rival.strength*5,defeated:false},raids:Math.max(0,Number(loc.raids)||0),controlled:!!loc.controlled,occupantsDefeated:loc.occupantsDefeated||0,raidDefenders:Array.isArray(loc.raidDefenders)?loc.raidDefenders:[],raidScale:Math.max(1,Number(loc.raidScale)||1)})),boss,rivalries:old.rivalries||RIVAL_GANGS.filter(other=>other.id!==rival.id&&Math.abs(other.strength-rival.strength)>12).map(other=>({gangId:other.id,standing:'hostile'})),history:Array.isArray(old.history)?old.history:[],relationship:{...(old.relationship||{}),points:Math.max(-100,Math.min(500,Number(old.relationship?.points)||0)),gangMissions:Math.max(0,Number(old.relationship?.gangMissions)||0),rivalFights:Math.max(0,Number(old.relationship?.rivalFights)||0),hasJob:!!s.job?.employed,history:Array.isArray(old.relationship?.history)?old.relationship.history:[]}};for(const loc of c.factions[rival.id].locations){const lt=loc.lieutenant;if(lt&&!lt.maxHealth){lt.maxHealth=Math.max(Number(lt.health)||0,300+rival.strength*5);if(!lt.defeated&&(Number(lt.stage)||0)===0)lt.health=lt.maxHealth;}}
  c.factions[rival.id].relationship.rank=gangRankFor(c.factions[rival.id]).id;c.factions[rival.id].leaderRelationship={...(old.leaderRelationship||{}),points:c.factions[rival.id].relationship.points,rank:c.factions[rival.id].relationship.rank};
  // Each faction has exactly twenty low-level street members. Lieutenants and
  // bosses remain separate persistent identities and are not counted here.
  const faction=c.factions[rival.id];
  const legacyOverflow=faction.memberRoster.slice(20);
  if(legacyOverflow.length){
   world.characterMigrationOverflow ||= [];
   for(const person of legacyOverflow)world.characterMigrationOverflow.push({...person,sourceGang:rival.id});
   faction.memberRoster=faction.memberRoster.slice(0,20);
  }
  for(const member of faction.memberRoster){
   member.personId ||= `${rival.id}-person-${c.nextPersonNumber++}`;
   const previouslyDefeated=member.everDefeated??(member.status==='defeated');member.status ||= 'available'; member.condition ??=100; member.stage ||=0;member.currentHealth=Number.isFinite(Number(member.currentHealth))?Math.max(0,Number(member.currentHealth)):Math.round((Number(member.maxHealth)||100)*(Number(member.condition??100)/100));member.healthUpdatedAt=Number(member.healthUpdatedAt)||Number(member.defeatedAt)||Date.now();member.healthRemainderMs=Math.max(0,Number(member.healthRemainderMs)||0);member.timesDefeated=Math.max(0,Number(member.timesDefeated)||0);member.everDefeated=!!previouslyDefeated;
   member.level=Math.max(1,Number(member.level)||1);member.xp=Math.max(0,Number(member.xp)||0);member.skillPoints=Math.max(0,Number(member.skillPoints)||0);
   member.speed=Math.max(1,Number(member.speed)||18);member.memberNumber=Number(member.memberNumber)||((Number(String(member.id||'').match(/(\d{3})$/)?.[1])||20));member.rankMultiplier=1+(20-member.memberNumber)*.03;member.factionMultiplier=1+Math.max(0,rival.strength-30)*.0045;if(member.memberNumber===20&&!member.rankScaledVersion){member.archetype='Corner Regular';member.attack=Math.min(Number(member.attack)||18,18+rival.strength*.075);member.defense=Math.min(Number(member.defense)||16,16+rival.strength*.065);member.maxHealth=Math.min(Number(member.maxHealth)||90,90+rival.strength*.65);member.equipment={weapon:'street-baton'};member.underlings=[];}if(!member.rankScaledVersion){member.attack=Math.round((member.attack||20)*member.rankMultiplier*member.factionMultiplier);member.defense=Math.round((member.defense||18)*member.rankMultiplier*member.factionMultiplier);member.speed=Math.round((member.speed||18)*member.rankMultiplier*member.factionMultiplier);member.maxHealth=Math.round((member.maxHealth||100)*member.rankMultiplier*member.factionMultiplier);member.rankScaledVersion=1;}member.ratingFactor={attack:1,defense:1,speed:1};member.equipment ||= {};member.underlings ||= makeUnderlings(member,rival);
   member.ratingFactor ||= {attack:.88+Math.random()*.24,defense:.88+Math.random()*.24,speed:.88+Math.random()*.24};
   member.equipment=normalizeRivalEquipment(member.equipment);if(member.memberNumber===20)member.underlings=[];
  }
  const existingNumbers=new Set(faction.memberRoster.map(member=>Number(member.memberNumber)).filter(Number.isFinite));
  for(let memberNumber=1;memberNumber<=20;memberNumber++){
   if(existingNumbers.has(memberNumber))continue;
   const serial=c.nextPersonNumber++,profile=profileFor(rival,memberNumber);
   const member={id:`${rival.id}-member-${String(memberNumber).padStart(3,'0')}`,memberNumber,name:profile.name.replace(/ · .+$/,''),archetype:profile.archetype,attack:profile.attack,defense:profile.defense,speed:profile.speed,maxHealth:profile.maxHealth,currentHealth:profile.maxHealth,healthUpdatedAt:Date.now(),healthRemainderMs:0,timesDefeated:0,everDefeated:false,status:'available',stage:0,condition:100,createdAt:Date.now(),personId:`${rival.id}-person-${serial}`,level:1,xp:0,skillPoints:0,rankMultiplier:profile.rankMultiplier,factionMultiplier:profile.factionMultiplier,rankScaledVersion:1,ratingFactor:{attack:1,defense:1,speed:1}};
   member.equipment=memberNumber===20?{weapon:'street-baton'}:randomRivalEquipment();member.underlings=memberNumber===20?[]:makeUnderlings(member,rival);faction.memberRoster.push(member);
  }
  faction.memberRoster.sort((a,b)=>(Number(a.memberNumber)||0)-(Number(b.memberNumber)||0));
  for(const loc of faction.locations)if(loc.sourceLocationId&&!world.usedLocations.includes(loc.sourceLocationId))world.usedLocations.push(loc.sourceLocationId);
 }
 const usedFighterNames=new Set();
 for(const rival of RIVAL_GANGS){for(const member of c.factions[rival.id].memberRoster){
  const current=String(member.name||'').trim().replace(/\s+·\s+.+$/,'');
  if(!current||GENERIC_FIGHTER_NAMES.has(current.toLowerCase())||usedFighterNames.has(current.toLowerCase()))member.name=stableNameFor(member.id,usedFighterNames);
  else member.name=current;
  usedFighterNames.add(member.name.toLowerCase());
 }}
 if(!world.characterPoolsInitialized){
  c.fightOffers=[];
  const legacy=Array.isArray(world.characterMigrationOverflow)?world.characterMigrationOverflow:[];
  let serial=1;
  const makePerson=(source,role,locationId='')=>{const base=source||{};const first=MEMBER_FIRST[Math.floor(Math.random()*MEMBER_FIRST.length)],last=MEMBER_LAST[Math.floor(Math.random()*MEMBER_LAST.length)];const personId=base.personId||`city-person-${String(serial++).padStart(5,'0')}`;const person={id:personId,name:`${base.name?.replace(/ · .+$/,'')||`${first} ${last}`} · ${personId.slice(-5)}`,role,locationId,personality:['reserved','ambitious','warm','guarded','outspoken','analytical','resourceful','charismatic'][Math.floor(Math.random()*8)],backstory:`${role} with personal ties, ambitions and a history in ${locationId||'the city'}.`,relationships:{trust:0,respect:0,affinity:0},level:1,xp:0,skillPoints:0,attack:base.attack||18+Math.floor(Math.random()*12),defense:base.defense||18+Math.floor(Math.random()*12),speed:base.speed||18+Math.floor(Math.random()*12),equipment:base.equipment||randomRivalEquipment(),underlings:base.underlings||[]};world.people[person.id]=person;return person;};
  const oldPool=[...legacy];while(oldPool.length<640)oldPool.push(null);
  const blackMarket=oldPool.slice(0,100).map(x=>makePerson(x,'Black-market contact'));
  let cursor=100;const community={};
  for(const loc of CITY_LOCATIONS){community[loc.id]=oldPool.slice(cursor,cursor+10).map((x,i)=>makePerson(x,['Banker','Doctor','Nurse','Medic','Shopkeeper','Mechanic','Teacher','Clerk','Community organizer','Security attendant'][i],loc.id));cursor+=10;}
  const communityRoles=['Banker','Doctor','Nurse','Medic','Shopkeeper','Mechanic','Teacher','Clerk','Community organizer','Security attendant'];for(const loc of CITY_LOCATIONS)while(community[loc.id].length<10){const index=community[loc.id].length;community[loc.id].push(makePerson(null,communityRoles[index],loc.id));}
  const cityResidents=Array.from({length:640},()=>makePerson(null,'City resident'));
  world.characterPools={blackMarket,community,cityResidents};world.characterPoolsInitialized=true;world.characterPoolsSummary={gangMembers:160,blackMarket:100,communityPersonnel:CITY_LOCATIONS.length*10,cityResidents:640,total:160+100+CITY_LOCATIONS.length*10+640};
  delete world.characterMigrationOverflow;
 }
 c.totalStreetDefeats=Object.values(c.factions).reduce((n,f)=>n+(f.streetDefeats||0),0);return c;
}
const factionFor=(s,id)=>{const c=ensureGangCampaign(s);const key=id||c.focus;return key==='any'?null:c.factions[key]?{id:key,...c.factions[key]}:null};
function profileFor(rival,index){
 const a=index===20?MEMBER_ARCHETYPES[0]:MEMBER_ARCHETYPES[Math.floor(Math.random()*MEMBER_ARCHETYPES.length)];
 const rankMultiplier=1+(20-index)*.03;
 const factionMultiplier=1+Math.max(0,rival.strength-30)*.0045;
 const first=MEMBER_FIRST[Math.floor(Math.random()*MEMBER_FIRST.length)],last=MEMBER_LAST[Math.floor(Math.random()*MEMBER_LAST.length)];
 return {name:`${first} ${last} · ${rival.id.toUpperCase()}-${String(index).padStart(4,'0')}`,archetype:a.name,
  attack:Math.round((a.attack+rival.strength*.075)*rankMultiplier*factionMultiplier),
  defense:Math.round((a.defense+rival.strength*.065)*rankMultiplier*factionMultiplier),
  speed:Math.round((18+rival.strength*.025)*rankMultiplier*factionMultiplier),
  maxHealth:Math.round((a.health+rival.strength*.65)*rankMultiplier*factionMultiplier),rankMultiplier,factionMultiplier};
}
export function getStreetFightOffers(s,count=Infinity){
 const c=ensureGangCampaign(s);if(c.active)return [];
 c.fightOffers=Array.isArray(c.fightOffers)?c.fightOffers:[];
 const result=[];
 for(const gang of RIVAL_GANGS){
  const faction=c.factions[gang.id];
  const now=Date.now();for(const m of faction.memberRoster){const max=Math.max(1,Number(m.maxHealth)||100),current=Math.max(0,Math.min(max,Number(m.currentHealth??max)));const last=Number(m.healthUpdatedAt)||now;const elapsed=Math.max(0,Math.min(30*24*60*60*1000,now-last));const total=Math.max(0,Number(m.healthRemainderMs)||0)+elapsed;const gained=Math.floor(total/30000);m.currentHealth=Math.min(max,current+gained);m.healthRemainderMs= m.currentHealth>=max?0:total%30000;m.healthUpdatedAt=now;m.condition=Math.round(100*m.currentHealth/max);if(m.status==='cooldown'&&now-(m.lastEncounterAt||0)>=10*60*1000&&m.currentHealth>0){m.status='available';m.stage=0;}if((m.status==='defeated'||m.status==='hospitalized')&&m.currentHealth>=10){m.status='available';m.stage=0;m.recoveredAt=now;}}
  let eligible=faction.memberRoster.filter(m=>m.currentHealth>0&&(m.status==='available'||m.status==='offered')); if(!eligible.length&&faction.memberRoster.some(m=>m.status==='rotated')){for(const m of faction.memberRoster)if(m.status==='rotated')m.status='available';eligible=faction.memberRoster.filter(m=>m.status==='available');}
  const current=c.fightOffers.filter(id=>eligible.some(m=>m.id===id));
  const missing=Math.max(0,10-current.length);
  const candidates=eligible.filter(m=>!current.includes(m.id));
  for(let i=candidates.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
  const chosen=[...current,...candidates.slice(0,missing).map(m=>m.id)];
  for(const m of faction.memberRoster)if(chosen.includes(m.id)&&m.status==='available')m.status='offered';
  c.fightOffers=c.fightOffers.filter(id=>!faction.memberRoster.some(m=>m.id===id));
  c.fightOffers.push(...chosen);
  for(const member of faction.memberRoster.filter(m=>chosen.includes(m.id))){
   const factor=member.ratingFactor||{attack:1,defense:1,speed:1};
   const gearStats=Object.values(member.equipment||{}).reduce((a,id)=>{const item=CATALOG_GEAR.find(x=>x.id===id);for(const [k,v] of Object.entries(item?.bonus||{}))a[k]=(a[k]||0)+v;return a;},{combat:0,defense:0,speed:0});
   const ratings={attack:Math.max(1,Math.round((member.attack||20)*factor.attack+gearStats.combat*.35)),defense:Math.max(1,Math.round((member.defense||18)*factor.defense+gearStats.defense*.45)),speed:Math.max(1,Math.round((member.speed||18)*factor.speed+gearStats.speed*.25))};
   result.push({id:member.id,gangId:gang.id,gangName:gang.name,name:member.name,archetype:member.archetype,attack:ratings.attack,defense:ratings.defense,speed:ratings.speed,health:member.maxHealth,currentHealth:member.currentHealth??member.maxHealth,stage:member.stage||0,status:member.status,condition:member.condition??100,memberNumber:member.memberNumber,timesDefeated:member.timesDefeated||0,equipment:Object.values(member.equipment||{}),underlings:member.underlings||[],level:member.level||1,skillPoints:member.skillPoints||0});
  }
 }
 return result.slice(0,Number.isFinite(count)?Math.max(0,count):undefined);
}
export function maybeTriggerActivityGangAmbush(s,activity='travel',{random=Math.random}={}){
 const risk={travel:.055,explore:.075,searchDistrict:.09,searchCityLoot:.1,hustle:.13,underground:.17,completeMissionStage:.055,operateBusinessAsset:.035,collectLabProduction:.04}[activity];if(!risk||s.player.hospitalized||s.player.health<10||s.gangs?.campaign?.active)return null;
 const heat=Math.max(0,Number(s.player.progression?.heat)||0),districtRisk=Math.max(0,Number(DISTRICTS.find(x=>x.name===s.player.district)?.risk)||0),rep=Math.max(0,Number(s.player.progression?.streetRep)||0);
 const chance=Math.min(.42,risk+heat*.0018+districtRisk*.012+Math.min(20,rep)*.001);if(random()>=chance)return null;
 const offers=getStreetFightOffers(s,Infinity);if(!offers.length||s.player.energy<2)return null;
 const focus=s.gangs?.campaign?.focus||'any',districtGangs=RIVAL_GANGS.filter(g=>g.districts.includes(s.player.district)).map(g=>g.id);const preferred=focus!=='any'?offers.filter(x=>x.gangId===focus):offers.filter(x=>districtGangs.includes(x.gangId));const pool=preferred.length?preferred:offers;const chosen=pool[Math.floor(random()*pool.length)];if(!chosen)return null;
 const message=startStreetFight(s,chosen.id);const encounter=s.gangs.campaign.active;if(encounter){encounter.ambush=true;encounter.activity=activity;encounter.log.unshift(`AMBUSH: ${encounter.opponent.name} and ${encounter.opponent.underlings?.length||0} backup member(s) targeted you after ${activity}. Heat ${heat}; district risk ${districtRisk}.`);return `Gang ambush! ${message} Backup: ${encounter.opponent.underlings?.length||0}.`;}return null;
}

export function refreshStreetFightOffers(s){const c=ensureGangCampaign(s);if(c.active)throw new Error('Finish the active encounter before refreshing the fight board.');c.fightOffers=[];for(const f of Object.values(c.factions))for(const m of f.memberRoster)if(m.status==='offered')m.status='rotated';return 'The rival rosters have been reshuffled. Fighters moved to the bench will not reappear until the available pool cycles.';}
export function getCombatRatings(s){
 const home=activeHomeBuffs(s);const activeBuffs=(s.player.activeGymBuffs||[]).filter(x=>x.expiresAt>Date.now());s.player.activeGymBuffs=activeBuffs;s.player.maxEnergy=(s.player.baseMaxEnergy||100)+activeBuffs.reduce((n,x)=>n+(x.effects?.maxEnergy||0),0);const cls=playerClassBonus(s),gear=equipmentBonuses(s),equipped=Object.values(s.inventory?.equipped||{}).map(id=>CATALOG_GEAR.find(x=>x.id===id)).filter(Boolean);
 const activeVehicle=(s.vehicles?.owned||[]).find(v=>v.id===s.vehicles?.active);const vehicleDef=activeVehicle?VEHICLE_CATALOG.find(v=>v.id===activeVehicle.id):null;const vehicleAttack=vehicleDef?.attack||0,vehicleDefense=vehicleDef?.defense||0,cheats=s.settings?.cheats||{};const weapon=(gear.combat||0)+(gear.attack||0)+vehicleAttack; const buffs=(s.player.activeGymBuffs||[]).filter(x=>x.expiresAt>Date.now()).reduce((a,x)=>{for(const [k,v] of Object.entries(x.effects||{}))a[k]=(a[k]||0)+v;return a;},{});
 return {attack:Math.max(1,Math.round(20+((s.player.strength||1)+(home.strength||0))*2+((s.player.dexterity||1)+(home.dexterity||0))*.65+weapon+cls.attack+(buffs.attack||0)+(cheats.maxCombatStats?10000:0))),defense:Math.max(1,Math.round(20+((s.player.defense||1)+(home.defense||0))*2+(gear.defense||0)+vehicleDefense+cls.defense+(buffs.defense||0)+(cheats.maxCombatStats?10000:0))),speed:Math.max(1,Math.round(20+((s.player.speed||1)+(home.speed||0))*2+((s.player.dexterity||1)+(home.dexterity||0))*.35+cls.speed+(gear.speed||0)+(buffs.speed||0)))};
}
const RIVAL_EQUIPMENT_IDS=['street-baton','utility-blade','reinforced-club','compact-sidearm','service-revolver','protective-vest','ballistic-vest','reinforced-helmet','padded-jacket','field-duffel'];
function randomRivalEquipment(){const count=1+Math.floor(Math.random()*3),out={};for(let i=0;i<count;i++){const id=RIVAL_EQUIPMENT_IDS[Math.floor(Math.random()*RIVAL_EQUIPMENT_IDS.length)];const item=CATALOG_GEAR.find(x=>x.id===id);if(item)out[item.slot||`gear${i}`]=id;}return out;}
function normalizeRivalEquipment(equipment){const valid={};for(const [slot,id] of Object.entries(equipment||{})){if(CATALOG_GEAR.some(x=>x.id===id))valid[slot]=id;}return Object.keys(valid).length?valid:randomRivalEquipment();}
function makeUnderlings(member,rival){const count=Math.floor(Math.random()*4);return Array.from({length:count},(_,i)=>({id:`${member.id}-underling-${i+1}`,name:`${MEMBER_FIRST[Math.floor(Math.random()*MEMBER_FIRST.length)]} ${MEMBER_LAST[Math.floor(Math.random()*MEMBER_LAST.length)]}`,role:['Lookout','Driver','Backup','Associate'][i%4],attack:Math.max(1,Math.round(member.attack*(.35+Math.random()*.18))),defense:Math.max(1,Math.round(member.defense*(.35+Math.random()*.18))),speed:Math.max(1,Math.round((member.speed||18)*(.4+Math.random()*.2))),equipment:randomRivalEquipment()}));}

export function getBlackMarketTaskCharacter(s,taskKey){const c=ensureGangCampaign(s),pool=s.careerWorld.characterPools.blackMarket;s.careerWorld.blackMarketTaskAssignments ||= {};const key=String(taskKey||'').trim();if(!key)throw new Error('A task identifier is required.');const existing=s.careerWorld.blackMarketTaskAssignments[key];if(existing){const found=pool.find(x=>x.id===existing);if(found)return found;}const assigned=new Set(Object.values(s.careerWorld.blackMarketTaskAssignments));const available=pool.filter(x=>!assigned.has(x.id));if(!available.length)throw new Error('All reserved black-market contacts are currently assigned.');const person=available[Math.floor(Math.random()*available.length)];s.careerWorld.blackMarketTaskAssignments[key]=person.id;return person;}
export function getCommunityPersonnel(s,locationId){ensureGangCampaign(s);const pool=s.careerWorld.characterPools.community;return pool[locationId]||[];}
export function useCommunityMedic(s,locationId,personId){const staff=getCommunityPersonnel(s,locationId).find(x=>x.id===personId);if(!staff||!['Doctor','Nurse','Medic'].includes(staff.role))throw new Error('Select a doctor, nurse or medic assigned to this location.');const cost=staff.role==='Doctor'?180:staff.role==='Nurse'?95:60;if(s.player.cash<cost)throw new Error(`You need $${cost} for this treatment.`);spend(s,cost,`Treatment by ${staff.name}`);s.player.health=Math.min(s.player.maxHealth||100,s.player.health+(staff.role==='Doctor'?55:staff.role==='Nurse'?35:25));s.player.hospitalized=s.player.health<10;s.player.healthClock=s.player.healthClock||{updatedAt:Date.now(),remainderMs:0};s.player.healthClock.updatedAt=Date.now();s.player.healthClock.remainderMs=0;return `${staff.name} provided treatment. Health restored.`;}
export function setGangFocus(s,id='any'){const c=ensureGangCampaign(s);if(id!=='any'&&!RIVAL_GANGS.some(x=>x.id===id))throw new Error('Gang not found.');c.focus=id;return id==='any'?'You will encounter members from all rival gangs.':`Focus set to ${RIVAL_GANGS.find(x=>x.id===id).name}.`;}
export function startStreetFight(s,id){
 const c=ensureGangCampaign(s);if(c.active)throw new Error('Finish the active street encounter first.');if(s.player.hospitalized||s.player.health<10)throw new Error('You are in the hospital. Recover to at least 10 health before fighting again.');if(s.player.energy<1)throw new Error('You need 1 Energy to start a street fight.');
 let rival=null,member=null;for(const faction of RIVAL_GANGS){const record=c.factions[faction.id];const found=record.memberRoster?.find(x=>x.id===id&&(x.status==='available'||x.status==='offered'||x.status==='active'));if(found){rival=faction;member=found;break;}}
 if(!member)throw new Error('Choose one of the available gang-member opponents. Refresh the fight board for new opponents.');const f=c.factions[rival.id];
 member.status='active';const factor=member.ratingFactor||{attack:1,defense:1,speed:1};const gearStats=Object.values(member.equipment||{}).reduce((a,id)=>{const item=CATALOG_GEAR.find(x=>x.id===id);for(const [k,v] of Object.entries(item?.bonus||{}))a[k]=(a[k]||0)+v;return a;},{combat:0,defense:0,speed:0});
 const profile={name:member.name,archetype:member.archetype,level:member.level||1,attack:Math.max(1,Math.round((member.attack||20)*factor.attack+gearStats.combat*.35)),defense:Math.max(1,Math.round((member.defense||18)*factor.defense+gearStats.defense*.45)),speed:Math.max(1,Math.round((member.speed||18)*factor.speed+gearStats.speed*.25)),maxHealth:Math.max(1,Number(member.maxHealth)||100),equipment:member.equipment,underlings:member.underlings};
 normalizeCrewHealth(member);const startingHealth=Math.max(1,Math.min(profile.maxHealth,Number(member.currentHealth??Math.round(profile.maxHealth*(Number(member.condition??100)/100)))));c.fightOffers=(c.fightOffers||[]).filter(x=>x!==member.id);c.active={kind:'street',gangId:rival.id,memberId:member.id,memberNumber:member.memberNumber||f.nextMember,opponent:profile,stage:0,condition:Math.round(100*startingHealth/profile.maxHealth),rivalHealth:startingHealth,startedAt:Date.now(),log:[`${profile.name}, ${profile.archetype} of ${rival.name}, steps forward. The fight continues until the rival is beaten or you are hospitalized.`]};s.player.energy-=1;return `${profile.name} steps forward. Keep fighting until their health reaches zero or you are hospitalized.`;
}
export function resolveGangEncounterStep(s,tactic='attack',{random=Math.random}={}){
 const c=ensureGangCampaign(s),e=c.active;if(!e||e.kind!=='street')throw new Error('No active street fight.');if(!['attack','defend','flank'].includes(tactic))throw new Error('Choose attack, defend or flank.');if(s.player.hospitalized||s.player.health<10)throw new Error('You are in the hospital and cannot continue fighting.');if(s.player.energy<1)throw new Error('You need 1 Energy for this fight action.');s.player.energy-=1;
 const ratings=getCombatRatings(s),support=(e.opponent.underlings||[]).reduce((n,x)=>n+x.attack*.12+x.defense*.08+x.speed*.035,0);const playerCrew=squad(ensureGang(s));const crewAttack=playerCrew.reduce((n,m)=>n+m.attack*.12+m.speed*.05+(m.morale||0)*.04,0),crewDefense=playerCrew.reduce((n,m)=>n+m.defense*.09,0);e.turnIndex=Math.max(0,Number(e.turnIndex)||0);const actor=e.turnIndex===0?null:(playerCrew.length?playerCrew[(e.turnIndex-1)%playerCrew.length]:null);const actorName=actor?.name||s.player.name;
 const actorAttack=actor?(actor.attack*.72+actor.speed*.18):ratings.attack*.82+ratings.speed*.24;const strength=(actorAttack+crewAttack*.25+({attack:7,defend:1,flank:4}[tactic]))*(.94+random()*.12)*characterMultiplier(s,'gangAttack');const resistance=e.opponent.defense*.82+e.opponent.attack*.22+support;const rivalDamage=Math.max(1,Math.round(Math.max(1,strength-resistance*.48)*({attack:1.25,defend:.65,flank:1}[tactic])*.22));
 const backupDamage=Math.round((e.opponent.underlings||[]).reduce((n,u)=>n+Math.max(0,Number(u.attack)||0)*.018,0)*(tactic==='defend'?.55:1));const incomingBase=Math.max(2,Math.round(e.opponent.attack*.17+support*.12-(ratings.defense+crewDefense)*.055));const activeSpeed=actor?Math.max(0,Number(actor.speed)||0):Math.max(0,Number(ratings.speed)||0);const crewSpeed=playerCrew.reduce((n,m)=>n+(Number(m.speed)||0),0)/Math.max(1,playerCrew.length);const speedEvasion=Math.max(.72,1-(activeSpeed+crewSpeed*.35)/220);const incoming=Math.max(1,Math.round(incomingBase*speedEvasion*(tactic==='defend'?.58:tactic==='flank'?.82:1)*(.9+Math.max(0,Math.min(1,Number(random())||0))*.2)+backupDamage));let memberDamage=0,memberHospitalized='';if(actor){const live=(s.gangs?.roster||[]).find(x=>x.id===actor.id);memberDamage=Math.max(1,Math.round(incoming));if(live){damageCrewMember(live,memberDamage);if(live.hospitalized)memberHospitalized=live.name;}}else{s.player.health=s.settings?.cheats?.invincible?100:Math.max(0,s.player.health-incoming);}e.turnIndex++;const priorRivalHealth=Math.max(0,Number(e.rivalHealth??e.opponent.maxHealth));e.rivalHealth=Math.max(15,priorRivalHealth-rivalDamage);e.condition=Math.max(0,Math.round(e.rivalHealth/Math.max(1,e.opponent.maxHealth)*100));e.stage++;
 const memberRecord=c.factions[e.gangId].memberRoster?.find(x=>x.id===e.memberId);if(memberRecord){memberRecord.stage=e.stage;memberRecord.condition=e.condition;memberRecord.currentHealth=e.rivalHealth;}
 e.log.unshift(`${actorName} acts (${actor?'gang member turn':'player opening turn'}) using ${tactic.toUpperCase()} · Crew support ${Math.round(crewAttack)}: ${rivalDamage} damage to ${e.opponent.name}; ${e.opponent.name} HP ${e.rivalHealth}/${e.opponent.maxHealth}. You take ${incoming} damage${backupDamage?` (including ${backupDamage} from rival backup)`:''}; ${actor?`${actor.name} takes ${memberDamage} damage${memberHospitalized?` and is hospitalized (bill $${Math.max(75,Math.round((actor.maxHealth||100)*5))})`:''}.`:'crew support takes '+memberDamage+' damage.'} Turn order advances to the next fighter.`);
 const encounterEnded=e.rivalHealth<=15||s.player.health<10;recordFighterCombat(s,actor?[actor]:[],{type:'street fight',opponent:e.opponent.name,tactic,round:e.stage,damageDealt:rivalDamage,damageTaken:incoming,result:e.rivalHealth<=15&&s.player.health>=10?'engaged':encounterEnded?'loss':'engaged'});
 if(encounterEnded){const rival=RIVAL_GANGS.find(x=>x.id===e.gangId),f=c.factions[e.gangId];
  if(s.player.health<10){s.player.hospitalized=true;s.player.health=Math.min(9,s.player.health);s.player.healthClock=s.player.healthClock||{updatedAt:Date.now(),remainderMs:0};s.player.healthClock.updatedAt=Date.now();s.player.healthClock.remainderMs=0;const record=f.memberRoster?.find(x=>x.id===e.memberId);if(record){record.status='cooldown';record.lastEncounterAt=Date.now();record.stage=0;record.condition=e.condition;record.currentHealth=e.rivalHealth;record.healthUpdatedAt=Date.now();record.healthRemainderMs=0;}c.fightOffers=(c.fightOffers||[]).filter(id=>id!==e.memberId);f.history.unshift({at:Date.now(),type:'street-member',name:e.opponent.name,result:'player-hospitalized'});c.active=null;return `You were hospitalized after fighting ${e.opponent.name}. The rival escaped with ${e.rivalHealth} HP remaining.`;}
  e.awaitingOutcome=true;e.outcomeOptions=['leave','loot','hospitalize'];e.rivalHealth=15;e.condition=Math.max(1,Math.round(15/Math.max(1,e.opponent.maxHealth)*100));e.log.unshift(`${e.opponent.name} is down to 15 HP. Choose whether to leave, loot their current loadout, or hospitalize them.`);return `${e.opponent.name} is down to 15 HP. Choose: Leave, Loot, or Hospitalize.`;
 }
 return `${e.opponent.name} has ${e.rivalHealth}/${e.opponent.maxHealth} health remaining. Continue the fight.`;
}

export function resolveStreetFightOutcome(s,choice='leave',{random=Math.random}={}){
 const c=ensureGangCampaign(s),e=c.active;if(!e||e.kind!=='street'||!e.awaitingOutcome)throw new Error('No defeated rival is awaiting an outcome.');if(!['leave','loot','hospitalize'].includes(choice))throw new Error('Choose leave, loot or hospitalize.');
 const f=c.factions[e.gangId],rival=RIVAL_GANGS.find(x=>x.id===e.gangId),record=f.memberRoster?.find(x=>x.id===e.memberId);let collected=[];if(!record)throw new Error('The rival record could not be found.');
 if(choice==='leave'){record.status='cooldown';record.currentHealth=15;record.condition=Math.max(1,Math.round(15/Math.max(1,e.opponent.maxHealth)*100));record.lastEncounterAt=Date.now();record.healthUpdatedAt=Date.now();record.healthRemainderMs=0;record.stage=0;c.history.unshift({at:Date.now(),gang:rival.name,type:'street-member',name:e.opponent.name,result:'escaped-at-15hp'});c.active=null;return `You leave ${e.opponent.name} at 15 HP. They retreat and may recover before another encounter.`;}
 let cashLoot=0;if(choice==='loot'){for(const id of Object.values(e.opponent.equipment||{})){const item=CATALOG_GEAR.find(x=>x.id===id);if(!item)continue;addInventoryCopy(s,id);collected.push(item.name);}if(!collected.length)throw new Error('This rival has no transferable weapons or protection to loot.');cashLoot=earn(s,rollFightLoot(random),`Street-fight loot: ${e.opponent.name}`);record.status='defeated';record.currentHealth=0;record.condition=0;record.defeatedAt=Date.now();record.healthUpdatedAt=Date.now();record.healthRemainderMs=0;record.stage=0;}
 if(choice==='hospitalize'){record.status='hospitalized';record.currentHealth=0;record.condition=0;record.healthUpdatedAt=Date.now();record.healthRemainderMs=0;record.hospitalizedAt=Date.now();addHeat(s,12);addReputation(s,5);}
 if(!record.everDefeated){f.streetDefeats++;c.totalStreetDefeats++;record.everDefeated=true;}record.timesDefeated=(record.timesDefeated||0)+1;record.xp=(record.xp||0)+25;while(record.xp>=(record.level||1)*100){record.xp-=(record.level||1)*100;record.level=(record.level||1)+1;record.skillPoints=(record.skillPoints||0)+1;}f.relationship.rivalFights=(f.relationship.rivalFights||0)+1;adjustGangRelationship(s,e.gangId,GANG_RELATIONSHIP_RULES.actions.rivalFightWin,`resolved rival fight against ${rival.name}`);f.history.unshift({at:Date.now(),type:'street-member',name:e.opponent.name,result:choice});c.history.unshift({at:Date.now(),gang:rival.name,type:'street-member',name:e.opponent.name,result:choice});recordMilestoneProgress(s,'fightsWon',1);awardXp(s,5);awardCrewXp(s,25);addReputation(s,choice==='hospitalize'?5:0.15);c.active=null;
 return choice==='loot'?`Victory. You looted ${e.opponent.name}: ${collected.join(', ')} transferred to your inventory and recovered $${cashLoot.toLocaleString('en-US')}. ${rival.name}: ${f.streetDefeats}/20 street members defeated.`:`You hospitalized ${e.opponent.name}. Heat increased by 12 and street reputation increased by 5. ${rival.name}: ${f.streetDefeats}/20 street members defeated.`;
}

export function startGangLieutenantChallenge(s,locationId){if(s.player.hospitalized||s.player.health<10)throw new Error('You are in the hospital. Recover to at least 10 health before starting another encounter.');const c=ensureGangCampaign(s);if(c.active)throw new Error('Finish the active encounter first.');const pair=Object.entries(c.factions).flatMap(([gangId,f])=>f.locations.map(loc=>({gangId,f,loc}))).find(x=>x.loc.id===locationId);if(!pair)throw new Error('Gang location not found.');const rival=RIVAL_GANGS.find(x=>x.id===pair.gangId);if(pair.f.streetDefeats<20)throw new Error(`Defeat 20 ${rival.name} street members first (${pair.f.streetDefeats}/20).`);if(pair.loc.lieutenant.defeated)throw new Error('This lieutenant has already been defeated.');chargeFightAction(s);c.active={kind:'lieutenant',gangId:pair.gangId,locationId,opponent:{name:pair.loc.lieutenant.name,attack:65+rival.strength*2.2,defense:58+rival.strength*2,maxHealth:pair.loc.lieutenant.health},stage:pair.loc.lieutenant.stage,condition:Math.max(0,100-(pair.loc.lieutenant.stage||0)*25),log:[`Lieutenant ${pair.loc.lieutenant.name} is now in scope at ${pair.loc.name}.`]};return `Lieutenant ${pair.loc.lieutenant.name} is exposed. Defeat all three stages to unlock the spot raid.`;}
export function startGangSpotRaid(s,locationId){
 if(s.player.hospitalized||s.player.health<10)throw new Error('You are in the hospital. Recover to at least 10 health before starting another encounter.');const c=ensureGangCampaign(s);if(c.active)throw new Error('Finish the active encounter first.');if(s.player.energy<1)throw new Error('You need 1 Energy for this fight action.');
 const pair=Object.entries(c.factions).flatMap(([gangId,f])=>f.locations.map(loc=>({gangId,f,loc}))).find(x=>x.loc.id===locationId);
 if(!pair)throw new Error('Gang location not found.');if(!pair.loc.lieutenant.defeated)throw new Error('Defeat this location lieutenant before raiding the gang spot.');if(pair.loc.controlled)throw new Error('You already control this location.');if(pair.loc.raids>=5)throw new Error('This location is ready for takeover.');
 const rival=RIVAL_GANGS.find(x=>x.id===pair.gangId),loc=pair.loc,scale=loc.raidScale;
 if(!loc.raidDefenders?.length){loc.raidDefenders=[];for(let i=0;i<3;i++){const serial=c.nextPersonNumber++;loc.raidDefenders.push({id:`${loc.id}-raid-${loc.raids+1}-member-${i+1}`,name:`${MEMBER_FIRST[Math.floor(Math.random()*MEMBER_FIRST.length)]} ${MEMBER_LAST[Math.floor(Math.random()*MEMBER_LAST.length)]} · OCCUPANT-${String(serial).padStart(5,'0')}`,attack:55+scale*12+rival.strength+Math.floor(Math.random()*15),defense:50+scale*11+rival.strength+Math.floor(Math.random()*15),maxHealth:300+scale*90+rival.strength*3+Math.floor(Math.random()*60),stage:0,condition:100,status:'active'});}}
 const defender=loc.raidDefenders.find(x=>x.status!=='defeated');if(!defender)throw new Error('All defenders in this raid are already cleared. Resolve the takeover progress before starting another raid.');chargeFightAction(s);
 c.active={kind:'raid',gangId:pair.gangId,locationId,memberId:defender.id,opponent:defender,stage:defender.stage||0,condition:defender.condition??100,log:[`Raid ${loc.raids+1}/5 begins at ${loc.name}. Three unique occupants defend this spot; escalation ${scale}.`,`${defender.name} steps forward.`]};
 return `Raid ${loc.raids+1}/5 begins. Defeat all three occupants; each requires three weakening stages.`;
}

export function startGangBossChallenge(s,gangId){if(s.player.hospitalized||s.player.health<10)throw new Error('You are in the hospital. Recover to at least 10 health before starting another encounter.');const c=ensureGangCampaign(s);if(c.active)throw new Error('Finish the active encounter first.');const f=c.factions[gangId];if(!f)throw new Error('Gang not found.');if(f.locations.some(x=>!x.controlled))throw new Error('Take over every gang location before challenging its boss.');const masteryCount=Object.entries(s.missions?.mastery||{}).filter(([key,x])=>!key.startsWith('opportunity:')&&(Number(x.level)||0)>=3).length;const missionProgress=(Number(s.missions?.totalCompleted)||0)>=15||masteryCount>=3;if(s.player.progression.level<15||s.player.progression.streetRep<80||!missionProgress)throw new Error('The gang boss requires Level 15, 80 street reputation and either 15 completed missions or three mission categories at mastery level 3, after complete territory control.');if(f.boss.defeated)throw new Error('This gang boss has already been defeated.');chargeFightAction(s);const rival=RIVAL_GANGS.find(x=>x.id===gangId);const stage=f.boss.challengeStage||0;c.active={kind:'boss',gangId,opponent:{name:f.boss.name,attack:520+rival.strength*10,defense:460+rival.strength*9,maxHealth:f.boss.health},stage,condition:Math.max(0,100-stage*10),log:[`${f.boss.name}, boss of ${rival.name}, enters the nine-stage final campaign challenge.`,`${rival.name} leadership is protected by a career-wide territory network; this is an endgame opponent.`]};return `${f.boss.name} is exposed. The boss requires nine weakening stages; progress persists between attempts.`;}
export function resolveGangCampaignStep(s,tactic='attack'){
 if(s.player.hospitalized||s.player.health<10)throw new Error('You are in the hospital and cannot continue fighting.');const c=ensureGangCampaign(s),e=c.active;if(!e)throw new Error('No active campaign encounter.');if(!['attack','defend','flank'].includes(tactic))throw new Error('Choose attack, defend or flank.');if(s.player.energy<1)throw new Error('You need 1 Energy for this fight action.');
 s.player.energy-=1;const maxStages=e.kind==='boss'?9:3;
 const gear=equipmentBonuses(s);const playerPower=(s.player.strength*2+s.player.dexterity+s.player.speed*.6+gear.combat+(gear.attack||0)+gear.defense*.25+Object.keys(s.inventory?.equipped||{}).length*1.5+(tactic==='defend'?3:tactic==='flank'?7:10))*characterMultiplier(s,'gangAttack');
 const enemyPower=e.opponent.defense*.22+e.opponent.attack*.18;
 const damage=Math.max(e.kind==='boss'?12:10,Math.round((playerPower*2.2-enemyPower*.08+22)*(0.85+Math.random()*.3)));
 const rawIncoming=Math.max(2,Math.round(e.opponent.attack*(e.kind==='boss'?.045:e.kind==='lieutenant'?.025:.018)*(tactic==='defend'?.45:1)));const incoming=Math.max(1,Math.round(Math.max(1,rawIncoming-gear.defense*.12)*(1-characterReduction(s,'gangDefense'))));
 s.player.health=s.settings?.cheats?.invincible?100:Math.max(0,s.player.health-incoming);e.condition=Math.max(0,e.condition-damage);e.stage++;
 if(e.kind==='lieutenant'){
  const loc=c.factions[e.gangId].locations.find(x=>x.id===e.locationId);loc.lieutenant.stage=e.stage;loc.lieutenant.health=Math.max(0,loc.lieutenant.health-damage*4);
 }else if(e.kind==='raid'){
  const loc=c.factions[e.gangId].locations.find(x=>x.id===e.locationId),member=loc.raidDefenders.find(x=>x.id===e.memberId);
  if(member){member.stage=e.stage;member.condition=e.condition;if(e.stage>=3)member.status='defeated';}
  loc.raidProgress=loc.raidDefenders.reduce((n,x)=>n+(x.stage||0),0);loc.occupantsDefeated=loc.raidDefenders.filter(x=>x.status==='defeated').length;
 }else if(e.kind==='boss'){
  const boss=c.factions[e.gangId].boss;boss.challengeStage=e.stage;boss.stage=e.stage;boss.health=Math.max(0,boss.health-damage*55);
 }
 e.log.unshift(`${HIERARCHY_STEPS[Math.min(e.stage-1,2)]||'Final push'}: ${tactic} exchange deals ${damage} progress; your condition −${incoming}.`);
 if(s.player.health<10){s.player.hospitalized=true;s.player.health=Math.min(9,s.player.health);s.player.healthClock=s.player.healthClock||{updatedAt:Date.now(),remainderMs:0};s.player.healthClock.updatedAt=Date.now();s.player.healthClock.remainderMs=0;c.history.unshift({at:Date.now(),gang:RIVAL_GANGS.find(x=>x.id===e.gangId).name,type:e.kind,name:e.opponent.name,result:'player-hospitalized'});c.active=null;return `You were hospitalized during the ${e.kind} encounter with ${e.opponent.name}. You cannot die. Health regenerates 1 point every 30 seconds; use hospital treatment or healing items to recover faster.`;}
 if(e.kind==='raid'&&e.stage>=3){
  const f=c.factions[e.gangId],loc=f.locations.find(x=>x.id===e.locationId),next=loc.raidDefenders.find(x=>x.status!=='defeated');
  if(next){const loot=rollFightLoot(Math.random),paid=earn(s,loot,`Gang-spot fight loot: ${e.opponent.name}`);recordMilestoneProgress(s,'fightsWon',1);c.active={...e,memberId:next.id,opponent:next,stage:next.stage||0,condition:next.condition??100,log:[`${next.name} takes the next defensive position. ${loc.raidDefenders.filter(x=>x.status==='defeated').length}/3 occupants defeated.`,...e.log]};return `${e.opponent.name} defeated. You recovered ${paid.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})} in loot. ${loc.raidDefenders.filter(x=>x.status==='defeated').length}/3 occupants cleared; ${next.name} is next.`;}
  const rival=RIVAL_GANGS.find(x=>x.id===e.gangId),loot=rollFightLoot(Math.random),paid=earn(s,loot,`Gang-spot fight loot: ${e.opponent.name}`);recordMilestoneProgress(s,'fightsWon',1);loc.raids++;loc.occupantsDefeated=0;loc.property.condition=Math.max(0,loc.property.condition-8);loc.raidProgress=0;loc.raidDefenders=[];loc.raidScale++;loc.history||=[];loc.history.unshift({at:Date.now(),raid:loc.raids,result:'cleared',occupants:3});f.history.unshift({at:Date.now(),type:'raid',location:loc.name,raid:loc.raids,result:'cleared',occupants:3});if(loc.raids===5){addReputation(s,4);awardXp(s,100);}c.active=null;return `${loc.raids===5?'Fifth raid cleared. All three occupants were defeated; this location can now be taken over.':'Raid cleared. All three occupants were defeated; the location has reset with stronger members for the next raid.'} You recovered ${paid.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})} in loot.`;
 }
 if(e.stage>=maxStages){
  const f=c.factions[e.gangId],rival=RIVAL_GANGS.find(x=>x.id===e.gangId);let paid=0;
  if(e.kind==='lieutenant'){
   const loot=rollFightLoot(Math.random);paid=earn(s,loot,`Lieutenant fight loot: ${e.opponent.name}`);recordMilestoneProgress(s,'fightsWon',1);
   const loc=f.locations.find(x=>x.id===e.locationId);loc.lieutenant.defeated=true;loc.lieutenant.stage=maxStages;loc.lieutenant.health=0;f.history.unshift({at:Date.now(),type:'lieutenant',name:loc.lieutenant.name,result:'defeated'});c.history.unshift({at:Date.now(),gang:rival.name,type:'lieutenant',name:loc.lieutenant.name,result:'defeated',location:loc.name});
  }else if(e.kind==='boss'){
   const loot=rollFightLoot(Math.random);paid=earn(s,loot,`Boss fight loot: ${e.opponent.name}`);recordMilestoneProgress(s,'fightsWon',1);
   f.boss.defeated=true;f.boss.stage=maxStages;f.boss.challengeStage=maxStages;f.boss.health=0;f.history.unshift({at:Date.now(),type:'boss',name:f.boss.name,result:'defeated'});c.history.unshift({at:Date.now(),gang:rival.name,type:'boss',name:f.boss.name,result:'defeated'});
  }
  c.active=null;return e.kind==='lieutenant'?`Lieutenant defeated. The gang spot is now open for raids. You recovered ${paid.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})} in loot.`:`${rival.name} boss defeated. The gang campaign is complete. You recovered ${paid.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})} in loot.`;
 }
 return `${e.opponent.name} weakened (${e.stage}/${maxStages}). ${maxStages-e.stage} stages remain.`;
}

export function takeOverGangLocation(s,locationId){const c=ensureGangCampaign(s);const pair=Object.entries(c.factions).flatMap(([gangId,f])=>f.locations.map(loc=>({gangId,f,loc}))).find(x=>x.loc.id===locationId);if(!pair)throw new Error('Gang location not found.');if(!pair.loc.lieutenant.defeated)throw new Error('Defeat the lieutenant first.');if(pair.loc.raids<5)throw new Error(`Complete five raids first (${pair.loc.raids}/5).`);if(pair.loc.controlled)throw new Error('Location already taken over.');pair.loc.controlled=true;pair.f.boss.territoryWeakening=(pair.f.boss.territoryWeakening||0)+1;pair.f.boss.health=Math.max(300,(pair.f.boss.health||1800)-180);pair.f.history.unshift({at:Date.now(),type:'takeover',location:pair.loc.name,result:'captured'});c.history.unshift({at:Date.now(),gang:RIVAL_GANGS.find(x=>x.id===pair.gangId).name,type:'takeover',location:pair.loc.name,result:'captured'});return `${pair.loc.name} is under your control. ${pair.f.locations.filter(x=>x.controlled).length}/${pair.f.locations.length} gang locations taken.`;}
function syncFighterRank(member){const rank=Math.min(10,1+Math.floor((Math.max(1,Number(member.level)||1)-1)/5));if(rank>(member.rank||1)){member.rank=rank;member.rankName=['Rookie','Prospect','Associate','Soldier','Veteran','Specialist','Enforcer','Captain','Lieutenant','Underboss'][rank-1];member.rankPromotedAt=Date.now();}return member;}
function awardCrewXp(s,amount,participants=squad(ensureGang(s))){const ids=new Set(participants.map(x=>x.id));for(const member of s.gangs?.roster||[]){if(!ids.has(member.id))continue;member.xp=(member.xp||0)+amount;while(member.xp>=(member.level||1)*100){member.xp-=(member.level||1)*100;member.level=(member.level||1)+1;member.skillPoints=(member.skillPoints||0)+1;}syncFighterRank(member);}}
export function trainGangMember(s,memberId,focus='attack'){
 const member=(s.gangs?.roster||[]).find(x=>x.id===memberId);if(!member)throw new Error('Gang member not found.');if(!['attack','defense','speed'].includes(focus))throw new Error('Choose attack, defense or speed training.');
 if((s.player.stamina||0)<10)throw new Error('You need 10 stamina to run this training session.');if((s.player.cash||0)<100)throw new Error('You need $100 for the training session.');
 s.player.stamina-=10;spend(s,100,`Gang training: ${member.name}`);const before=Math.max(1,Number(member[focus])||1);const gain=Math.max(1,Math.round(before*.04));member[focus]=before+gain;member.xp=(Number(member.xp)||0)+25;while(member.xp>=(member.level||1)*100){member.xp-=member.level*100;member.level=(member.level||1)+1;member.skillPoints=(member.skillPoints||0)+1;}syncFighterRank(member);
 member.trainingHistory||=[];member.trainingHistory.unshift({focus,statBefore:before,statAfter:member[focus],gain,cost:100,stamina:10,at:Date.now()});member.trainingHistory=member.trainingHistory.slice(0,100);member.trainingSessions=(Number(member.trainingSessions)||0)+1;
 s.events.unshift({at:Date.now(),text:`${member.name} completed permanent ${focus} training. +${gain} ${focus.toUpperCase()} and +25 fighter XP.`});return `${member.name} completed ${focus} training. Permanent +${gain} ${focus.toUpperCase()} · +25 XP.`;
}
export function gangMemberTrainingStatus(member){return Array.isArray(member?.trainingHistory)?member.trainingHistory:[];}

export function spendGangMemberSkillPoint(s,memberId,stat){const member=(s.gangs?.roster||[]).find(x=>x.id===memberId);if(!member)throw new Error('Gang member not found.');if(!['attack','defense','speed'].includes(stat))throw new Error('Choose attack, defense or speed.');if((member.skillPoints||0)<1)throw new Error('This gang member has no unspent skill points.');member.skillPoints--;member[stat]=(member[stat]||0)+1;return `${member.name||role(member.role)?.name||'Gang member'} gained +1 ${stat.toUpperCase()}.`;}
export function cancelGangEncounter(s){const c=ensureGangCampaign(s);if(!c.active)throw new Error('No active encounter.');const e=c.active;if(e.kind==='street'){const member=c.factions[e.gangId]?.memberRoster?.find(x=>x.id===e.memberId);if(member){member.status='cooldown';member.lastEncounterAt=Date.now();member.currentHealth=e.rivalHealth??member.currentHealth;member.condition=e.condition??member.condition;member.healthUpdatedAt=Date.now();member.healthRemainderMs=0;}c.fightOffers=(c.fightOffers||[]).filter(id=>id!==e.memberId);}c.active=null;return `You disengaged from ${e.opponent.name}. Campaign progress on this encounter was not advanced.`;}

export function attachGangMember(s,gangId,memberId){return attachGangMemberToCrew(s,gangId,memberId);}
export function recordGangEvent(s,gangId,eventId){const event=GANG_EVENT_DEFINITIONS.find(x=>x.id===eventId);if(!event)throw new Error('Gang event not found.');const rel=adjustGangRelationship(s,gangId,event.points,event.id);s.events.unshift({at:Date.now(),text:`${event.description} Standing ${event.points>0?'+':''}${event.points}.`});return `${event.description} Relationship ${rel.points}.`;}


export function equipGangMember(s,memberId,itemId){
 const g=ensureGang(s),member=g.roster.find(x=>x.id===memberId);
 if(!member)throw new Error('Gang member not found.');
 const item=CATALOG_GEAR.find(x=>x.id===itemId&&x.type==='equipment');
 if(!item)throw new Error('Choose valid equipment.');
 if(!(s.inventory.items||[]).some(x=>x.id===itemId&&Number(x.qty)>0))throw new Error('You do not own an available copy of that item.');
 member.equipment||={};
 const previous=member.equipment[item.slot];
 if(previous===itemId)throw new Error('That item is already equipped by this gang member.');
 if(previous)addInventoryCopy(s,previous);
 if(!removeInventoryCopy(s,itemId))throw new Error('You do not own an available copy of that item.');
 member.equipment[item.slot]=itemId;
 return `${item.name} assigned to ${member.name} (${role(member.role)?.name||'gang member'}).`;
}
export function unequipGangMember(s,memberId,slot){
 const g=ensureGang(s),member=g.roster.find(x=>x.id===memberId);
 if(!member?.equipment?.[slot])throw new Error('That member has no item in this slot.');
 const id=member.equipment[slot];delete member.equipment[slot];addInventoryCopy(s,id);
 return `${member.name} returned the ${slot} item to inventory.`;
}
