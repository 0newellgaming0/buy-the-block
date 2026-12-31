import {LIFE_BALANCE} from '../content/catalogs/balance.js';
export const CHARACTER_CLASSES = Object.freeze({
  runner: { id:'runner', starterStats:{attack:7,defense:8,speed:16}, name:'Runner', icon:'🏃', description:'Fast routes, delivery work and movement contracts. Mission XP +8%; stamina recovery remains your fastest resource.', energyMs:100000, staminaMs:60000, cashBonus:0, buffs:{missionXp:1.08,missionCategories:['delivery','logistics_run','sourcing_run','setup_breakdown']} },
  fighter: { id:'fighter', starterStats:{attack:16,defense:13,speed:7}, name:'Fighter', icon:'🥊', description:'A pressure-tested combat specialist. Gang attack +12%; energy recovery remains your fastest resource.', energyMs:60000, staminaMs:100000, cashBonus:0, buffs:{gangAttack:1.12,missionCategories:['security_watch','cleanup','quick_gig','neighborhood_support']} },
  hustler: { id:'hustler', starterStats:{attack:9,defense:9,speed:10}, name:'Hustler', icon:'💼', description:'Turns neighborhood opportunities into steady income. Paid income +10% with balanced resource recovery.', energyMs:80000, staminaMs:80000, cashBonus:10, buffs:{income:1.10,missionCategories:['quick_gig','small_sale','bulk_order','repeat_customer','event_opportunity']} },
  fixer: { id:'fixer', starterStats:{attack:8,defense:12,speed:9}, name:'Fixer', icon:'🧩', description:'Builds trust, resolves problems and opens doors. Reputation gains +12%.', energyMs:100000, staminaMs:100000, cashBonus:0, buffs:{reputation:1.12,missionCategories:['customer_recovery','community_contract','neighborhood_support','referral']} },
  broker: { id:'broker', starterStats:{attack:7,defense:10,speed:11}, name:'Broker', icon:'📈', description:'Finds margins, moves volume and cultivates repeat accounts. Contract income +12%.', energyMs:100000, staminaMs:100000, cashBonus:0, buffs:{income:1.12,missionReward:1.06,missionCategories:['bulk_order','small_sale','referral','repeat_customer','creative_booking']} },
  technician: { id:'technician', starterStats:{attack:11,defense:12,speed:8}, name:'Technician', icon:'🛠️', description:'Solves practical and technical problems. Mission complications are less severe and technical contracts pay more.', energyMs:100000, staminaMs:100000, cashBonus:0, buffs:{missionRisk:0.12,missionReward:1.06,missionCategories:['service_booking','property_check','setup_breakdown','restock_request']} },
  enforcer: { id:'enforcer', starterStats:{attack:15,defense:17,speed:5}, name:'Enforcer', icon:'🛡️', description:'A durable presence in contested territory. Incoming gang-fight damage −10%.', energyMs:100000, staminaMs:100000, cashBonus:0, buffs:{gangDefense:0.90,gangAttack:1.06,missionCategories:['security_watch','cleanup','quick_gig','sourcing_run']} },
  scout: { id:'scout', starterStats:{attack:9,defense:8,speed:15}, name:'Scout', icon:'👁️', description:'Reads the block, spots openings and finds hard-to-reach opportunities. Mission XP +6% and reputation +5%.', energyMs:100000, staminaMs:100000, cashBonus:0, buffs:{missionXp:1.06,reputation:1.05,missionCategories:['sourcing_run','logistics_run','property_check','referral','security_watch']} }
});
export const RESOURCE_MAX = 100;
const trainingActive = (s, now=Date.now()) => s.player.training && Number(s.player.training.expiresAt)>now ? s.player.training : null;
export function resourceRates(s, now=Date.now()) {
  const c=s.player.characterClassChosen?(CHARACTER_CLASSES[s.player.characterClass]||CHARACTER_CLASSES.hustler):{energyMs:100000,staminaMs:100000};
  const training=trainingActive(s,now);
  return { energyMs:Math.round(c.energyMs*(training&&training.type==='focus'?0.8:1)), staminaMs:Math.round(c.staminaMs*(training&&training.type==='conditioning'?0.8:1)) };
}
export function regenerateResources(s, now=Date.now()) {
  const p=s.player;
  if(!p.resourceClock)p.resourceClock={updatedAt:now,energyRemainderMs:0,staminaRemainderMs:0};
  const clock=p.resourceClock;
  const last=Number(clock.updatedAt)||now;
  const elapsed=Math.max(0,Math.min(30*24*60*60*1000,now-last));
  const c=p.characterClassChosen?(CHARACTER_CLASSES[p.characterClass]||CHARACTER_CLASSES.hustler):{energyMs:100000,staminaMs:100000};
  const training=p.training;
  const boostedElapsed=training&&training.expiresAt>last?Math.max(0,Math.min(elapsed,training.expiresAt-last)):0;
  for(const [key,intervalKey,remainderKey,maxKey,boostType] of [['energy','energyMs','energyRemainderMs','maxEnergy','focus'],['stamina','staminaMs','staminaRemainderMs','maxStamina','conditioning']]){
    const max=Math.max(1,Number(p[maxKey])||RESOURCE_MAX);
    const current=Math.max(0,Math.min(max,Number(p[key])||0));
    if(current>=max){p[key]=max;clock[remainderKey]=0;continue;}
    const baseInterval=c[intervalKey];
    const boostedInterval=training?.type===boostType?Math.round(baseInterval*.8):baseInterval;
    let remainder=Math.max(0,Number(clock[remainderKey])||0);
    let gained=0;
    if(boostedElapsed>0){const total=remainder+boostedElapsed;gained+=Math.floor(total/boostedInterval);remainder=total%boostedInterval;}
    const normalElapsed=elapsed-boostedElapsed;
    if(normalElapsed>0){const total=remainder+normalElapsed;gained+=Math.floor(total/baseInterval);remainder=total%baseInterval;}
    p[key]=Math.min(max,current+gained);
    clock[remainderKey]=p[key]>=max?0:remainder;
  }
  // Hunger declines gradually while the game is active. Returning after a long break
  // applies at most two hours of hunger loss, so offline time cannot empty the meter.
  if(!p.hungerClock)p.hungerClock={updatedAt:now,remainderMs:0};
  const hungerClock=p.hungerClock;
  const hungerLast=Number(hungerClock.updatedAt)||now;
  const hungerElapsed=Math.max(0,Math.min(LIFE_BALANCE.hungerOfflineCapMs||7200000,now-hungerLast));
  const hungerTotal=Math.max(0,Number(hungerClock.remainderMs)||0)+hungerElapsed;
  const hungerDrain=Math.floor(hungerTotal/(LIFE_BALANCE.hungerDrainIntervalMs||600000));
  p.hunger=Math.max(0,Math.min(100,Number(p.hunger??80)-hungerDrain));
  hungerClock.remainderMs=p.hunger>0?hungerTotal%(LIFE_BALANCE.hungerDrainIntervalMs||600000):0;
  hungerClock.updatedAt=now;
  // Hospital recovery is independent of Energy and Stamina: +1 Health per 30 real seconds.
  if(!p.healthClock)p.healthClock={updatedAt:last,remainderMs:0};
  const healthClock=p.healthClock;const healthLast=Number(healthClock.updatedAt)||last;const healthElapsed=Math.max(0,Math.min(30*24*60*60*1000,now-healthLast));
  if(Number(p.health)<10)p.hospitalized=true;
  if(p.hospitalized){const total=Math.max(0,Number(healthClock.remainderMs)||0)+healthElapsed;const gained=Math.floor(total/30000);healthClock.remainderMs=total%30000;p.health=Math.min(Number(p.maxHealth)||100,Math.max(0,Number(p.health)||0)+gained);if(p.health>=Number(p.maxHealth||100))healthClock.remainderMs=0;if(p.health>=10)p.hospitalized=false;}else healthClock.remainderMs=0;
  healthClock.updatedAt=now;
  // Recruited gang members use the same persistent, elapsed-time recovery model.
  // Legacy saves migrate from `health` to `currentHealth` without losing damage.
  for(const gangMember of s.gangs?.roster||[]){
    const maxHealth=Math.max(1,Number(gangMember.maxHealth)||Number(gangMember.health)||100);
    const currentHealth=Math.max(0,Math.min(maxHealth,Number(gangMember.currentHealth??gangMember.health??maxHealth)));
    const memberLast=Number(gangMember.healthUpdatedAt)||now;
    const memberElapsed=Math.max(0,Math.min(30*24*60*60*1000,now-memberLast));
    const total=Math.max(0,Number(gangMember.healthRemainderMs)||0)+memberElapsed;
    const gained=currentHealth<maxHealth?Math.floor(total/30000):0;
    const recovered=Math.min(maxHealth,currentHealth+gained);
    gangMember.maxHealth=maxHealth;gangMember.currentHealth=recovered;gangMember.health=recovered;
    gangMember.condition=Math.round(recovered/maxHealth*100);
    gangMember.healthRemainderMs=recovered>=maxHealth?0:total%30000;
    gangMember.healthUpdatedAt=now;
    if(recovered<10){gangMember.hospitalized=true;gangMember.status='hospitalized';}
    else if(gangMember.hospitalized||gangMember.status==='hospitalized'){gangMember.hospitalized=false;gangMember.status='available';gangMember.recoveredAt=now;}
  }
  clock.updatedAt=now;
  if(p.training&&Number(p.training.expiresAt)<=now)p.training=null;
  return {energy:p.energy,stamina:p.stamina};
}
export function selectCharacterClass(s,id){
  if(!Object.hasOwn(CHARACTER_CLASSES,id))throw new Error('Choose a valid character type.');
  if(s.player.characterClassChosen)throw new Error('Your character type is already set. Start a new game to choose a different path.');
  s.player.characterClass=id;s.player.characterClassChosen=true;const starter=CHARACTER_CLASSES[id].starterStats||{attack:10,defense:10,speed:10};s.player.strength=starter.attack;s.player.defense=starter.defense;s.player.speed=starter.speed;s.player.difficulty=s.player.difficulty||'medium';s.player.characterCreation={...(s.player.characterCreation||{}),complete:true,step:3};
  return `${CHARACTER_CLASSES[id].name} selected. Your energy and stamina now regenerate according to this character type.`;
}
export const TRAINING_PROGRAMS = Object.freeze([
  {id:'conditioning',name:'Conditioning',facility:'Neighborhood Gym',icon:'🏋️',energy:8,stamina:8,durationMs:60*60*1000,effect:'Stamina regenerates 25% faster',description:'A focused conditioning session improves recovery from demanding assignments.'},
  {id:'focus',name:'Focus & Recovery',facility:'Community Wellness Studio',icon:'🧘',energy:8,stamina:8,durationMs:60*60*1000,effect:'Energy regenerates 25% faster',description:'A guided focus session helps you recover energy more quickly.'},
  {id:'streetwise',name:'Streetwise Workshop',facility:'Neighborhood Skills Center',icon:'🧠',energy:5,stamina:10,durationMs:60*60*1000,effect:'+10% mission cash and XP',description:'Sharpen your judgment, planning and local knowledge for upcoming contracts.'}
]);
export function startTraining(s,id,{now=Date.now()}={}){
  const program=TRAINING_PROGRAMS.find(x=>x.id===id);if(!program)throw new Error('Training program not found.');
  regenerateResources(s,now);
  if(s.player.training&&s.player.training.expiresAt>now)throw new Error('You already have an active training boost. Let it expire before starting another.');
  if(s.player.energy<program.energy)throw new Error(`You need ${program.energy} energy for this training session.`);
  if(s.player.stamina<program.stamina)throw new Error(`You need ${program.stamina} stamina for this training session.`);
  s.player.energy=Math.max(0,s.player.energy-program.energy);s.player.stamina=Math.max(0,s.player.stamina-program.stamina);
  s.player.training={type:id,name:program.name,startedAt:now,expiresAt:now+program.durationMs};
  s.events.unshift({at:Date.now(),text:`Training started: ${program.name}. ${program.effect} for 60 minutes.`});
  return `${program.name} complete. ${program.effect} for the next 60 minutes.`;
}
export function trainingRemaining(s,now=Date.now()){return Math.max(0,Math.ceil(((s.player.training?.expiresAt||0)-now)/1000));}

export const MORPHINE_SHOT_PRICE = 250;
export const MORPHINE_SHOT_HEAL = 30;
export function buyMorphineShots(s,count=1){
 const shots=Math.floor(Number(count));if(!Number.isFinite(shots)||shots<1||shots>10)throw new Error('Choose between 1 and 10 morphine shots.');
 const p=s.player,max=Math.max(1,Number(p.maxHealth)||100),missing=Math.max(0,max-(Number(p.health)||0));
 if(missing<=0)throw new Error('Your health is already full.');
 const needed=Math.ceil(missing/MORPHINE_SHOT_HEAL);if(shots>needed)throw new Error(`You only need ${needed} shot(s) to restore your remaining health.`);
 const cost=shots*MORPHINE_SHOT_PRICE;if((Number(p.cash)||0)<cost)throw new Error(`You need $${cost.toLocaleString('en-US')} for ${shots} morphine shot(s).`);
 p.cash-=cost;p.health=Math.min(max,(Number(p.health)||0)+shots*MORPHINE_SHOT_HEAL);p.hospitalized=p.health<10;
 p.healthClock=p.healthClock||{updatedAt:Date.now(),remainderMs:0};p.healthClock.updatedAt=Date.now();p.healthClock.remainderMs=0;
 p.statistics ||= {};p.statistics.medical ||= {morphineShots:0};p.statistics.medical.morphineShots=(p.statistics.medical.morphineShots||0)+shots;
 s.ledger.unshift({at:Date.now(),label:`Hospital morphine treatment · ${shots} shot(s)`,amount:-cost,kind:'expense'});
 s.events.unshift({at:Date.now(),text:`Purchased ${shots} morphine shot(s) at Newell General Hospital. Health +${Math.min(shots*MORPHINE_SHOT_HEAL,missing)}.`});
 return `${shots} morphine shot(s) administered. Health restored to ${p.health}/${max}.`;
}
