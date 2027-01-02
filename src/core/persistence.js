import {OfflineMultiplayerPersistence} from './multiplayer-persistence.js';
import {SAVE_KEY,SAVE_VERSION} from './constants.js';
import {normalizeState} from './state.js';
const SLOT_INDEX_KEY=`${SAVE_KEY}.slots`,ACTIVE_SLOT_KEY=`${SAVE_KEY}.active-slot`,DEFAULT_SLOT_ID='career-1';
const slotSaveKey=id=>`${SAVE_KEY}.slot.${id}`,slotPreviousKey=id=>`${SAVE_KEY}.slot.${id}.previous`;
function readSlotIndex(storage){
 let slots=[];try{const raw=storage?.getItem(SLOT_INDEX_KEY);if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed))slots=parsed.filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string');}}catch{}
 if(!slots.length){const now=new Date().toISOString(),legacy=storage?.getItem(SAVE_KEY),previous=storage?.getItem(PREVIOUS_KEY);slots=[{id:DEFAULT_SLOT_ID,name:'Career 1',createdAt:now,updatedAt:now}];if(legacy)storage?.setItem(slotSaveKey(DEFAULT_SLOT_ID),legacy);if(previous)storage?.setItem(slotPreviousKey(DEFAULT_SLOT_ID),previous);storage?.setItem(SLOT_INDEX_KEY,JSON.stringify(slots));storage?.setItem(ACTIVE_SLOT_KEY,DEFAULT_SLOT_ID);}
 let active='';try{active=storage?.getItem(ACTIVE_SLOT_KEY)||''}catch{}if(!slots.some(x=>x.id===active)){active=slots[0].id;storage?.setItem(ACTIVE_SLOT_KEY,active);}return slots;
}
export function getActiveSaveSlotId(storage=safeStorage()){const slots=readSlotIndex(storage);let id='';try{id=storage?.getItem(ACTIVE_SLOT_KEY)||''}catch{}return slots.some(x=>x.id===id)?id:slots[0].id;}
export function listSaveSlots(storage=safeStorage()){const slots=readSlotIndex(storage),active=getActiveSaveSlotId(storage);return slots.map(x=>({...x,active:x.id===active}));}
export function createSaveSlot(name,state,storage=safeStorage()){
 const slots=readSlotIndex(storage);if(slots.length>=10)throw new Error('You can keep up to 10 careers in this browser.');
 const clean=String(name||'').trim().slice(0,32)||`Career ${slots.length+1}`;const base=`career-${Date.now()}`;let id=base,n=2;while(slots.some(x=>x.id===id))id=`${base}-${n++}`;
 const normalized=validateSaveCandidate(state),serialized=JSON.stringify(normalized),now=new Date().toISOString();storage.setItem(slotSaveKey(id),serialized);slots.push({id,name:clean,createdAt:now,updatedAt:now});storage.setItem(SLOT_INDEX_KEY,JSON.stringify(slots));storage.setItem(ACTIVE_SLOT_KEY,id);storage.setItem(SAVE_KEY,serialized);storage.removeItem(PREVIOUS_KEY);storage.removeItem(slotPreviousKey(id));try{storage.removeItem(RESET_MARKER_KEY)}catch{}mirrorSaveToIndexedDb(serialized);return id;
}
export function switchSaveSlot(id,storage=safeStorage()){
 const slots=readSlotIndex(storage);if(!slots.some(x=>x.id===id))throw new Error('Career slot not found.');const raw=storage.getItem(slotSaveKey(id))||null;if(!raw)throw new Error('This career slot has no saved progress yet.');storage.setItem(ACTIVE_SLOT_KEY,id);storage.setItem(SAVE_KEY,raw);const previous=storage.getItem(slotPreviousKey(id));if(previous)storage.setItem(PREVIOUS_KEY,previous);else storage.removeItem(PREVIOUS_KEY);return loadGame(storage);
}
export function deleteSaveSlot(id,storage=safeStorage()){
 const slots=readSlotIndex(storage);if(slots.length<=1)throw new Error('Keep at least one career slot.');if(!slots.some(x=>x.id===id))throw new Error('Career slot not found.');const wasActive=getActiveSaveSlotId(storage)===id;storage.removeItem(slotSaveKey(id));storage.removeItem(slotPreviousKey(id));const remaining=slots.filter(x=>x.id!==id);storage.setItem(SLOT_INDEX_KEY,JSON.stringify(remaining));if(wasActive){const next=remaining[0];storage.setItem(ACTIVE_SLOT_KEY,next.id);const raw=storage.getItem(slotSaveKey(next.id));if(raw)storage.setItem(SAVE_KEY,raw);else storage.removeItem(SAVE_KEY);const previous=storage.getItem(slotPreviousKey(next.id));if(previous)storage.setItem(PREVIOUS_KEY,previous);else storage.removeItem(PREVIOUS_KEY);}return getActiveSaveSlotId(storage);
}
export class FallbackStorage {
  constructor(primary = null) { this.primary = primary; this.memory = new Map(); }
  getItem(key) { try { const value = this.primary?.getItem(key); return value ?? this.memory.get(key) ?? null; } catch { return this.memory.get(key) ?? null; } }
  setItem(key, value) { this.memory.set(key, String(value)); try { this.primary?.setItem(key, String(value)); } catch {} }
  removeItem(key) { this.memory.delete(key); try { this.primary?.removeItem(key); } catch {} }
}
const IDB_NAME='buy-the-block-local-saves',IDB_STORE='saves',IDB_KEY='primary';
const PREVIOUS_KEY=`${SAVE_KEY}.previous`;
const RESET_MARKER_KEY=`${SAVE_KEY}.reset`;
function openSaveDb(){return new Promise((resolve,reject)=>{if(!globalThis.indexedDB){reject(new Error('IndexedDB unavailable'));return;}const request=indexedDB.open(IDB_NAME,1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(IDB_STORE))request.result.createObjectStore(IDB_STORE)};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('Could not open save database'));});}
function validateSaveCandidate(candidate){
 if(!candidate||typeof candidate!=='object'||Array.isArray(candidate)||!candidate.player||typeof candidate.player!=='object'||!candidate.settings||typeof candidate.settings!=='object'||!candidate.player.progression||typeof candidate.player.progression!=='object'||!Number.isFinite(Number(candidate.player.cash)))throw new Error('Save integrity check failed: required player progress, cash, or settings data is missing.');
 if((Number(candidate.schemaVersion)||1)>SAVE_VERSION)throw new Error('This save was created by a newer game version.');
 const normalized=normalizeState(candidate);
 if(!normalized?.player||!normalized?.settings||!Array.isArray(normalized.inventory?.items))throw new Error('Save integrity check failed: normalized game data is incomplete.');
 return normalized;
}
function parseValidSave(raw){if(typeof raw!=='string'||!raw.trim())throw new Error('Save data is empty.');let parsed;try{parsed=JSON.parse(raw)}catch{throw new Error('Save data is not valid JSON.')}return validateSaveCandidate(parsed);}
export async function restoreIndexedDbSave(storage=null){
 try{
  const db=await openSaveDb();
  const records=await new Promise((resolve,reject)=>{const tx=db.transaction(IDB_STORE,'readonly'),store=tx.objectStore(IDB_STORE),primary=store.get(IDB_KEY),backup=store.get('previous');let a=null,b=null;primary.onsuccess=()=>{a=primary.result||null};backup.onsuccess=()=>{b=backup.result||null};tx.oncomplete=()=>resolve([a,b]);tx.onerror=()=>reject(tx.error)});
  db.close();const target=storage||globalThis.localStorage;if(!target)return false;
  const activeId=getActiveSaveSlotId(target),activeKey=slotSaveKey(activeId);
  try{if(target.getItem(RESET_MARKER_KEY)==='1')return false}catch{return false}
  let current=null;try{current=target.getItem(activeKey)||target.getItem(SAVE_KEY)}catch{}
  if(current){try{parseValidSave(current);return false}catch(error){if(/newer game version/i.test(error.message))return false;}}
  for(const value of records){if(!value)continue;try{parseValidSave(value);if(current)target.setItem(activeKey+'.corrupt',current);target.setItem(activeKey,value);target.setItem(SAVE_KEY,value);return true}catch{}}
  return false;
 }catch{return false;}
}
let idbWriteQueue=Promise.resolve();
function mirrorSaveToIndexedDb(serialized){idbWriteQueue=idbWriteQueue.then(()=>openSaveDb()).then(db=>new Promise((resolve,reject)=>{const tx=db.transaction(IDB_STORE,'readwrite'),store=tx.objectStore(IDB_STORE),read=store.get(IDB_KEY);read.onsuccess=()=>{if(read.result&&read.result!==serialized)store.put(read.result,'previous');store.put(serialized,IDB_KEY)};tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error)}})).catch(()=>{});return idbWriteQueue;}
export function safeStorage(){let primary=null;try{primary=globalThis.localStorage}catch{}return new FallbackStorage(primary);}
const LEGACY_SAVE_KEYS=['buy-the-block.save.v11','buy-the-block.save.v10','buy-the-block.save.v9','buy-the-block.save.v8','buy-the-block.save.v7','buy-the-block.save.v6','buy-the-block.save.v5','buy-the-block.save.v4','buy-the-block.save.v3','buy-the-block.save.v2','buy-the-block.save.v1'];
export function loadGame(storage=safeStorage()){
 let firstError=null;
 const activeId=getActiveSaveSlotId(storage);
 for(const key of [slotSaveKey(activeId),slotPreviousKey(activeId),SAVE_KEY,PREVIOUS_KEY,...LEGACY_SAVE_KEYS]){
  let raw=null;try{raw=storage?.getItem(key)}catch(error){firstError??=error;continue}
  if(!raw)continue;
  try{const parsed=parseValidSave(raw);if(key===slotPreviousKey(activeId)||key===PREVIOUS_KEY){const primaryKey=slotSaveKey(activeId),damaged=storage?.getItem(primaryKey);if(damaged){storage.setItem(primaryKey+'.corrupt',damaged);storage.setItem(SAVE_KEY+'.corrupt',damaged);}storage?.setItem(primaryKey,raw);storage?.setItem(SAVE_KEY,raw);storage?.setItem(PREVIOUS_KEY,raw);}else if(key===SAVE_KEY&&!storage?.getItem(slotSaveKey(activeId)))storage?.setItem(slotSaveKey(activeId),raw);return parsed}catch(error){
   firstError??=error;
   if(key===SAVE_KEY&&/newer game version/i.test(error.message))return {error:error.message};
   if(key===SAVE_KEY){
    const backup=storage?.getItem(PREVIOUS_KEY);
    if(backup){try{const recovered=parseValidSave(backup);storage.setItem(SAVE_KEY+'.corrupt',raw);storage.setItem(slotSaveKey(activeId)+'.corrupt',storage.getItem(slotSaveKey(activeId))||raw);storage.setItem(slotSaveKey(activeId),backup);storage.setItem(SAVE_KEY,backup);return recovered}catch{}}
    return {error:error.message};
   }
  }
 }
 return firstError?{error:firstError.message}:null;
}
export function saveGame(state,storage=safeStorage()){
 if(!storage)throw new Error('Save storage is unavailable. Your current session can continue, but progress may not persist after closing the browser.');
 const normalized=validateSaveCandidate(state),serialized=JSON.stringify(normalized),activeId=getActiveSaveSlotId(storage),activeKey=slotSaveKey(activeId),previousKey=slotPreviousKey(activeId);
 let current=null;try{current=storage.getItem(activeKey)||storage.getItem(SAVE_KEY)}catch(error){throw new Error('Save protection stopped the write because existing save data could not be read: '+error.message)}
 if(current){
  try{parseValidSave(current);storage.setItem(previousKey,current);storage.setItem(PREVIOUS_KEY,current)}
  catch(error){throw new Error('Save protection stopped an overwrite because the existing save is damaged or incompatible. Export or recover the existing save, or use the explicit Reset Game action before starting over. Original data was preserved. '+error.message)}
 }
 storage.setItem(activeKey,serialized);storage.setItem(SAVE_KEY,serialized);const slots=readSlotIndex(storage).map(x=>x.id===activeId?{...x,updatedAt:new Date().toISOString()}:x);storage.setItem(SLOT_INDEX_KEY,JSON.stringify(slots));try{storage.removeItem(RESET_MARKER_KEY)}catch{}mirrorSaveToIndexedDb(serialized);
 try{new OfflineMultiplayerPersistence({storage}).queueSnapshot(normalized)}catch{}
 return true;
}
export function deleteSave(storage=safeStorage()){const activeId=getActiveSaveSlotId(storage);for(const key of [slotSaveKey(activeId),slotPreviousKey(activeId),SAVE_KEY,PREVIOUS_KEY,'buy-the-block.save.v12',...LEGACY_SAVE_KEYS])storage?.removeItem(key);try{storage?.setItem(RESET_MARKER_KEY,'1')}catch{}}
export function encodeSave(state){return JSON.stringify({app:'BUY_THE_BLOCK',formatVersion:1,exportedAt:new Date().toISOString(),save:validateSaveCandidate(state)},null,2);}
export function decodeSave(text){
 let data;try{data=JSON.parse(String(text))}catch{throw new Error('The selected file is not valid JSON.')}
 const candidate=data?.app==='BUY_THE_BLOCK'?data.save:data;
 try{const imported=validateSaveCandidate(candidate);imported.ngncm={name:'ngncm',cheatEnabled:false,status:null,playerLevelAtEnable:null,enabledAt:null};imported.settings.cheatMode=false;return imported}catch(error){throw new Error('The selected file is not a valid BUY THE BLOCK save: '+error.message)}
}
