import {createInitialState,normalizeState} from './state.js';
import {loadGame,saveGame,deleteSave,safeStorage,decodeSave,listSaveSlots,createSaveSlot,switchSaveSlot,deleteSaveSlot} from './persistence.js';
import {ACTION_REGISTRY} from './action-registry.js';
import {DEFAULT_SETTINGS} from './settings.js';
import {regenerateResources} from '../systems/resources.js';
import {awardXp,reconcilePlayerLevelFromXp} from '../systems/progression.js';

// Every successful gameplay action receives a guaranteed XP award. Systems that
// already award their own XP retain their tuned rewards; this is a floor, not a
// replacement, so mission and victory bonuses are never reduced or duplicated.
const ACTION_XP = Object.freeze({
  resolveGangEncounterStep: 3, resolveGangCampaignStep: 4, fightGangRound: 4,
  startStreetFight: 2, startGangBattle: 3, startGangLieutenantChallenge: 3,
  startGangSpotRaid: 3, startGangBossChallenge: 4,
  advanceMissionStage: 3, completeMissionStage: 4, completeMission: 8,
  acceptMission: 2, resolveChapter: 8, startChapter: 2,
  work: 3, hustle: 3, underground: 3, searchDistrict: 2, explore: 2, travel: 1,
  trainStat: 3, study: 3, startTraining: 2, meal: 1, rest: 1, wash: 1,
  operateBusiness: 4, operateBusinessAsset: 3, completeBusinessMission: 5,
  organize: 3, invest: 2, craftItem: 3, useItem: 2, useGymStoreItem: 2
});
const META_ACTIONS = new Set(['renamePlayer','updateCharacterDraft','createCharacter','selectCharacterClass','spendPlayerSkillPoint','spendGangMemberSkillPoint','setGangFocus','cancelGangEncounter','abandonMission']);
function ensureActionXp(state, actionName, beforeProgression) {
  if (META_ACTIONS.has(actionName)) return 0;
  const p=state.player.progression, before=beforeProgression;
  // System-specific rewards (mission completion, victories, work, etc.) count
  // toward this action. Otherwise the engine supplies a small guaranteed award.
  if (p.xp === before.xp) awardXp(state, ACTION_XP[actionName] ?? 2);
  return Math.max(0, p.xp - before.xp);
}

function updatePlayerStatistics(before,after,actionName,result,resourceBaseline=before.player){
 const p=after.player,old=before.player,resourceBefore=resourceBaseline;const st=p.statistics ||= {actions:{total:0,byType:{}},combat:{},health:{},economy:{},missions:{},items:{},medical:{},energySpent:0,staminaSpent:0,playtimeMs:0};
 st.actions ||= {total:0,byType:{}};st.actions.byType ||= {};st.actions.total=(st.actions.total||0)+1;st.actions.byType[actionName]=(st.actions.byType[actionName]||0)+1;
 const elapsed=Math.max(0,Math.min(5*60*1000,Date.now()-(Number(old.statistics?.lastActiveAt)||Date.now())));st.playtimeMs=(st.playtimeMs||0)+elapsed;st.lastActiveAt=Date.now();
 st.health ||= {damageTaken:0,healingReceived:0};const healthDelta=(Number(p.health)||0)-(Number(old.health)||0);if(healthDelta>0)st.health.healingReceived=(st.health.healingReceived||0)+healthDelta;else if(healthDelta<0)st.health.damageTaken=(st.health.damageTaken||0)-healthDelta;
 st.energySpent=(st.energySpent||0)+Math.max(0,(Number(resourceBefore.energy)||0)-(Number(p.energy)||0));st.staminaSpent=(st.staminaSpent||0)+Math.max(0,(Number(resourceBefore.stamina)||0)-(Number(p.stamina)||0));
 st.economy ||= {cashEarned:0,cashSpent:0};if(!['deposit','withdraw'].includes(actionName)){const delta=(Number(p.cash)||0)-(Number(old.cash)||0);if(delta>0)st.economy.cashEarned=(st.economy.cashEarned||0)+delta;else if(delta<0)st.economy.cashSpent=(st.economy.cashSpent||0)-delta;}
 st.missions ||= {accepted:0,completed:0};if(actionName==='acceptMission')st.missions.accepted=(st.missions.accepted||0)+1;st.missions.completed=(st.missions.completed||0)+Math.max(0,(Number(after.missions?.totalCompleted)||0)-(Number(before.missions?.totalCompleted)||0));
 st.items ||= {used:0};if(actionName==='useItem')st.items.used=(st.items.used||0)+1;
 st.combat ||= {encounters:0,rivalDefeats:0,damageDealt:0};if(actionName==='startStreetFight')st.combat.encounters=(st.combat.encounters||0)+1;if(actionName==='resolveGangEncounterStep'){const prior=before.gangs?.campaign?.active;if(prior?.kind==='street'){const record=after.gangs?.campaign?.factions?.[prior.gangId]?.memberRoster?.find(x=>x.id===prior.memberId);const remaining=after.gangs?.campaign?.active?.memberId===prior.memberId?after.gangs.campaign.active.rivalHealth:(record?.currentHealth??prior.rivalHealth);st.combat.damageDealt=(st.combat.damageDealt||0)+Math.max(0,(Number(prior.rivalHealth)||0)-(Number(remaining)||0));}if(typeof result==='string'&&result.startsWith('Victory.'))st.combat.rivalDefeats=(st.combat.rivalDefeats||0)+1;}
}

// The UI may temporarily raise level while the unlock-all cheat is active.
// Restore it only in that case; normal gameplay level-ups must persist.
export function restoreTemporaryLevelOverride(state,originalLevel,unlockAll){
  if(unlockAll)state.player.progression.level=originalLevel;
}

export class GameEngine {
  constructor({storage=safeStorage(),autoSave=null}={}) {
    this.storage=storage;
    const loaded=loadGame(storage);
    this.state=loaded&&!loaded.error?loaded:createInitialState();
    this.lastError=loaded?.error||null;
    this.saveBlocked=!!loaded?.error;
    // Recover level from accumulated XP in saves affected by the former UI rollback.
    // This is a non-destructive migration: it never changes XP or skill points.
    const levelReconciled=!this.state.settings?.cheatMode&&reconcilePlayerLevelFromXp(this.state);
    if(levelReconciled&&this.state.settings.autoSave)this.write(this.state);
    regenerateResources(this.state);
    if(autoSave!==null)this.state.settings.autoSave=!!autoSave;
  }
  write(state) { if(this.saveBlocked)throw new Error('Save protection is active because existing save data could not be loaded. Export or recover it, or explicitly reset the game before overwriting it.');return saveGame(state,this.storage); }
  persist() { if(this.state.settings.autoSave)return this.write(this.state);return false; }
  act(name,...args) {
    const fn=ACTION_REGISTRY[name];
    if(!fn)throw new Error(`Unknown action: ${name}`);
    if(!this.state.player.characterClassChosen&&!['selectCharacterClass','renamePlayer','updateCharacterDraft','createCharacter'].includes(name))throw new Error('Choose your character type before starting activities. This choice sets your resource recovery path.');
    const before=this.state;const draft=structuredClone(before); regenerateResources(draft); const resourceBaseline={energy:draft.player.energy,stamina:draft.player.stamina}; const message=fn(draft,...args);
    const actionXp=ensureActionXp(draft,name,before.player.progression);
    const visibleMessage=actionXp?`${message} +${actionXp} XP.`:message;
    updatePlayerStatistics(before,draft,name,visibleMessage,resourceBaseline);
    const next=normalizeState(draft);
    const xpChanged=Number(next.player.progression.xp)!==Number(before.player.progression.xp);
    if(next.settings.autoSave||xpChanged||['advanceMissionStage','selectCharacterClass','startTraining','updateCharacterDraft','createCharacter','trainGangMember','renameGang','purchaseSpecialtyItem','redeemMonthlyPromoCode'].includes(name))this.write(next);
    this.state=next; return visibleMessage;
  }
  setSetting(key,value) {
    if(!Object.hasOwn(DEFAULT_SETTINGS,key))throw new Error(`Unknown setting: ${key}`);
    const next=normalizeState(structuredClone(this.state)); next.settings[key]=!!value;
    if(key==='cheatMode'&&value&&!next.ngncm?.cheatEnabled){next.ngncm={name:'ngncm',cheatEnabled:true,status:'cheat enabled',playerLevelAtEnable:Math.max(1,Math.floor(Number(next.player?.progression?.level)||1)),enabledAt:new Date().toISOString()};}
    this.write(next); // Persist the setting itself even when auto-save has just been disabled.
    this.state=next;return this.state.settings[key];
  }
  syncResources(now=Date.now()){const before=`${this.state.player.energy}:${this.state.player.stamina}:${this.state.player.hunger}:${this.state.player.training?.type||''}`;const crewBefore=(this.state.gangs?.roster||[]).map(m=>`${m.id}:${m.currentHealth??m.health??100}:${m.status||''}`).join('|');regenerateResources(this.state,now);const after=`${this.state.player.energy}:${this.state.player.stamina}:${this.state.player.hunger}:${this.state.player.training?.type||''}`;const crewAfter=(this.state.gangs?.roster||[]).map(m=>`${m.id}:${m.currentHealth??m.health??100}:${m.status||''}`).join('|');const changed=after!==before||crewAfter!==crewBefore;if(changed&&this.state.settings.autoSave)this.write(this.state);return changed}
  save(){return this.write(this.state)}
  listCareerSlots(){return listSaveSlots(this.storage)}
  createCareerSlot(name='New Career'){
    this.write(this.state);
    const id=createSaveSlot(name,createInitialState(),this.storage);
    this.state=loadGame(this.storage)||createInitialState();this.lastError=null;this.saveBlocked=false;regenerateResources(this.state);return id;
  }
  switchCareerSlot(id){
    this.write(this.state);
    const next=switchSaveSlot(id,this.storage);if(!next||next.error)throw new Error(next?.error||'The selected career could not be loaded.');
    this.state=next;this.lastError=null;this.saveBlocked=false;regenerateResources(this.state);return this.state;
  }
  deleteCareerSlot(id){
    const wasActive=listSaveSlots(this.storage).some(x=>x.id===id&&x.active);
    const nextId=deleteSaveSlot(id,this.storage);
    if(wasActive){const next=loadGame(this.storage);if(!next||next.error)throw new Error(next?.error||'The remaining career could not be loaded.');this.state=next;this.lastError=null;this.saveBlocked=false;regenerateResources(this.state);}
    return nextId;
  }
  importSave(text){const next=decodeSave(text);deleteSave(this.storage);this.saveBlocked=false;try{this.write(next)}catch(error){this.saveBlocked=true;throw error}this.state=next;this.lastError=null;return true;}
  reset(){deleteSave(this.storage);this.saveBlocked=false;this.lastError=null;this.state=createInitialState();if(this.state.settings.autoSave)this.save();return this.state}
  snapshot(){return structuredClone(this.state)}
}
