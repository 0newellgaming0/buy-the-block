import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { createInitialState, normalizeState } from '../src/core/state.js';
import { autoEquipGang } from '../src/systems/world-progression.js';
import { FIGHTER_ROLES, trainGangMember, renameGang, fightGangRound } from '../src/systems/gang-warfare.js';
import { CHARACTER_CLASSES } from '../src/systems/resources.js';
import { createCharacter } from '../src/systems/player-creation.js';
import { recordMilestoneProgress, milestoneOverview } from '../src/systems/milestones.js';
import { purchaseSpecialtyItem, redeemMonthlyPromoCode } from '../src/systems/specialty-store.js';
import { SPECIALTY_ITEMS } from '../src/systems/specialty-store.js';
import { ITEMS, WEAPONS } from '../src/content/catalogs/rpg.js';
import { MONTHLY_PROMOTIONS } from '../src/content/catalogs/monthly-promotions.js';

test('gang auto-equip scores available gear without an undefined score function', () => {
  const s=createInitialState();
  const item=[...ITEMS,...WEAPONS].find(x=>(x.type==='equipment'||x.slot==='weapon')&&x.slot);
  assert.ok(item,'catalog must include equippable gear');
  s.gangs={formed:true,roster:[{id:'fighter-1',role:'gangster',equipment:{},health:100,currentHealth:100,maxHealth:100,status:'available'}]};
  s.inventory.items=[{id:item.id,qty:1}];
  assert.match(autoEquipGang(s),/Auto-equipped 1/);
  assert.equal(s.inventory.items.length,0);
  assert.equal(Object.values(s.gangs.roster[0].equipment).includes(item.id),true);
});

test('gang training permanently increases the selected stat and records a session', () => {
  const s=createInitialState();s.player.cash=1000;s.player.stamina=100;
  s.gangs={formed:true,roster:[{id:'fighter-1',name:'Test Fighter',role:'gangster',attack:10,defense:10,speed:10,level:1,xp:0,skillPoints:0}]};
  const result=trainGangMember(s,'fighter-1','speed');
  assert.match(result,/Permanent/);
  assert.equal(s.gangs.roster[0].speed,11);
  assert.equal(s.gangs.roster[0].trainingSessions,1);
  assert.equal(s.gangs.roster[0].trainingHistory[0].statAfter,11);
  assert.equal(s.gangs.roster[0].activeTraining,undefined);
});

test('player can rename an existing gang and blank names are rejected', () => {
  const s=createInitialState();s.gangs={formed:true,name:'Old Crew',roster:[]};
  assert.match(renameGang(s,'New Block Union'),/New Block Union/);
  assert.equal(s.gangs.name,'New Block Union');
  assert.throws(()=>renameGang(s,'   '),/Enter a gang name/);
});

test('each archetype defines distinct attack, defense and speed starter values', () => {
  const values=Object.values(CHARACTER_CLASSES).map(x=>x.starterStats);
  assert.equal(values.length,8);
  assert.ok(values.every(x=>x&&x.attack>0&&x.defense>0&&x.speed>0));
  assert.ok(new Set(values.map(x=>[x.attack,x.defense,x.speed].join(':'))).size>=6);
  const s=createInitialState();
  s.player.characterCreation.draft={name:'Test Runner',characterClass:'runner',trait:'quick_learner',difficulty:'medium',skills:{intelligence:2,business:2,technical:2,influence:2,manualLabor:1,endurance:1}};
  createCharacter(s);
  assert.deepEqual([s.player.strength,s.player.defense,s.player.speed],[7,8,16]);
});

test('career milestones are categorized, extend beyond fixed thresholds and award Bus Tokens', () => {
  const s=createInitialState();
  recordMilestoneProgress(s,'cashEarned',10_000_000);
  const overview=milestoneOverview(s);
  assert.ok(overview.definitions.some(x=>x.category==='Wealth'&&x.id.startsWith('career-cashEarned-')));
  assert.ok(overview.claimed.some(x=>x.startsWith('career-cashEarned-')));
  assert.ok(s.player.busTokens>0);
  assert.ok(overview.next && overview.next.points>20);
});

test('specialty store spends Bus Tokens and adds catalog inventory or vehicles', () => {
  const s=createInitialState();s.player.busTokens=100;s.player.progression.level=30;
  purchaseSpecialtyItem(s,'masterwork-rifle');
  assert.equal(s.player.busTokens,72);
  assert.equal(s.inventory.items.find(x=>x.id==='masterwork-rifle')?.qty,1);
  purchaseSpecialtyItem(s,'armored-sedan');
  assert.ok(s.vehicles.owned.some(x=>x.id==='specialty-armored-sedan'&&x.speed===8));
  assert.throws(()=>purchaseSpecialtyItem(s,'armored-sedan'),/already own/);
});

test('monthly promotion codes validate format, expiry and one-time redemption',t=>{
  const s=createInitialState();
  assert.throws(()=>redeemMonthlyPromoCode(s,'not-a-code'),/format Month.Year.RandomWord/);
  if(!MONTHLY_PROMOTIONS.length){t.skip('No monthly promotion has been published into this branch yet.');return;}
  const promo=MONTHLY_PROMOTIONS.find(x=>Date.parse(x.expiresAt)>=Date.now());
  if(!promo){t.skip('Published monthly promotions are expired.');return;}
  const before=s.player.busTokens;
  const redeemAt=Math.max(Date.now(),Date.parse(promo.startsAt||0)+1);
  redeemMonthlyPromoCode(s,promo.code,{now:redeemAt});
  assert.equal(s.player.busTokens,before+(promo.rewardTokens||5));
  assert.throws(()=>redeemMonthlyPromoCode(s,promo.code,{now:redeemAt}),/already been redeemed/);
});

function combatState(speed,roll=.5){
  const s=createInitialState();s.player.characterClassChosen=true;s.player.characterClass='fighter';s.player.strength=12;s.player.defense=12;s.player.speed=speed;s.player.energy=100;s.player.health=100;
  const role=id=>FIGHTER_ROLES.find(x=>x.id===id);
  s.gangs={formed:true,name:'Speed Test',roster:['gangster','thief'].map((id,i)=>({...role(id),id:'crew-'+i,role:id,name:'Crew '+i,health:100,currentHealth:100,maxHealth:100,status:'available',equipment:{}})),districts:[],battle:{district:'The Bottom',rivalName:'Test Rival',round:0,score:0,enemyMorale:100,enemyStrength:120,playerHealth:100,playerTactics:[],npcResponses:[],log:[]},respect:0,history:[]};
  return s;
}
test('player and gang member speed ratings affect fighting outcomes',()=>{
  const slow=combatState(1),fast=combatState(40);
  fightGangRound(slow,'attack',()=>.5);fightGangRound(fast,'attack',()=>.5);
  assert.ok(fast.gangs.battle.score>slow.gangs.battle.score);
  assert.ok(fast.gangs.battle.playerHealth>=slow.gangs.battle.playerHealth);
});

test('fight randomizer changes round strength while allowing deterministic test rolls',()=>{
  const low=combatState(12),high=combatState(12);
  fightGangRound(low,'attack',()=>0);fightGangRound(high,'attack',()=>1);
  assert.notEqual(low.gangs.battle.score,high.gangs.battle.score);
});

test('legacy save normalization preserves token balances and gang training records',()=>{
  const raw=createInitialState();raw.player.busTokens=17;raw.gangs.roster=[{id:'legacy',trainingSessions:4,trainingHistory:[{focus:'attack',gain:1}]}];
  const normalized=normalizeState(raw);
  assert.equal(normalized.player.busTokens,17);
  assert.equal(normalized.gangs.roster[0].trainingSessions,4);
  assert.equal(normalized.gangs.roster[0].trainingHistory.length,1);
});

test('specialty catalog is modular and has multiple premium categories',()=>{
  assert.ok(SPECIALTY_ITEMS.length>=6);
  assert.ok(new Set(SPECIALTY_ITEMS.map(x=>x.category)).size>=4);
});

test('monthly promotion generator creates one formatted random-word code per month',()=>{
  const directory=mkdtempSync(join(tmpdir(),'buy-the-block-promo-'));
  const catalog=join(directory,'monthly-promotions.js');
  try{
    writeFileSync(catalog,'export const MONTHLY_PROMOTIONS = [];');
    const run=()=>spawnSync(process.execPath,['scripts/generate-monthly-promo.mjs'],{cwd:process.cwd(),env:{...process.env,PROMO_CATALOG_PATH:catalog,PROMO_NOW:'2027-03-02T09:42:00.000Z'},encoding:'utf8'});
    const first=run();assert.equal(first.status,0,first.stderr||first.stdout);
    const read=()=>{const source=readFileSync(catalog,'utf8'),match=source.match(/export const MONTHLY_PROMOTIONS = (\[[\s\S]*\]);/);assert.ok(match);return JSON.parse(match[1]);}
    const generated=read();assert.equal(generated.length,1);
    assert.match(generated[0].code,/^[A-Z][a-z]{2}\.\d{4}\.[A-Za-z]+$/);
    assert.equal(generated[0].rewardTokens,8);
    assert.equal(generated[0].startsAt,'2027-03-02T10:00:00.000Z');
    assert.equal(generated[0].expiresAt,'2027-03-09T10:00:00.000Z');
    const second=run();assert.equal(second.status,0,second.stderr||second.stdout);
    assert.equal(read().length,1);
  }finally{rmSync(directory,{recursive:true,force:true});}
});
