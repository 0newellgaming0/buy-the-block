import {OfflineMultiplayerPersistence} from './multiplayer-persistence.js';
import {SAVE_KEY,SAVE_VERSION} from './constants.js';
import {normalizeState} from './state.js';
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
  try{if(target.getItem(RESET_MARKER_KEY)==='1')return false}catch{return false}
  let current=null;try{current=target.getItem(SAVE_KEY)}catch{}
  if(current){try{parseValidSave(current);return false}catch(error){if(/newer game version/i.test(error.message))return false;}}
  for(const value of records){if(!value)continue;try{parseValidSave(value);if(current)target.setItem(SAVE_KEY+'.corrupt',current);target.setItem(SAVE_KEY,value);return true}catch{}}
  return false;
 }catch{return false;}
}
let idbWriteQueue=Promise.resolve();
function mirrorSaveToIndexedDb(serialized){idbWriteQueue=idbWriteQueue.then(()=>openSaveDb()).then(db=>new Promise((resolve,reject)=>{const tx=db.transaction(IDB_STORE,'readwrite'),store=tx.objectStore(IDB_STORE),read=store.get(IDB_KEY);read.onsuccess=()=>{if(read.result&&read.result!==serialized)store.put(read.result,'previous');store.put(serialized,IDB_KEY)};tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error)}})).catch(()=>{});return idbWriteQueue;}
export function safeStorage(){let primary=null;try{primary=globalThis.localStorage}catch{}return new FallbackStorage(primary);}
const LEGACY_SAVE_KEYS=['buy-the-block.save.v11','buy-the-block.save.v10','buy-the-block.save.v9','buy-the-block.save.v8','buy-the-block.save.v7','buy-the-block.save.v6','buy-the-block.save.v5','buy-the-block.save.v4','buy-the-block.save.v3','buy-the-block.save.v2','buy-the-block.save.v1'];
export function loadGame(storage=safeStorage()){
 let firstError=null;
 for(const key of [SAVE_KEY,PREVIOUS_KEY,...LEGACY_SAVE_KEYS]){
  let raw=null;try{raw=storage?.getItem(key)}catch(error){firstError??=error;continue}
  if(!raw)continue;
  try{return parseValidSave(raw)}catch(error){
   firstError??=error;
   if(key===SAVE_KEY&&/newer game version/i.test(error.message))return {error:error.message};
   if(key===SAVE_KEY){
    const backup=storage?.getItem(PREVIOUS_KEY);
    if(backup){try{const recovered=parseValidSave(backup);storage.setItem(SAVE_KEY+'.corrupt',raw);storage.setItem(SAVE_KEY,backup);return recovered}catch{}}
    return {error:error.message};
   }
  }
 }
 return firstError?{error:firstError.message}:null;
}
export function saveGame(state,storage=safeStorage()){
 if(!storage)throw new Error('Save storage is unavailable. Your current session can continue, but progress may not persist after closing the browser.');
 const normalized=validateSaveCandidate(state),serialized=JSON.stringify(normalized);
 let current=null;try{current=storage.getItem(SAVE_KEY)}catch(error){throw new Error('Save protection stopped the write because existing save data could not be read: '+error.message)}
 if(current){
  try{parseValidSave(current);storage.setItem(PREVIOUS_KEY,current)}
  catch(error){throw new Error('Save protection stopped an overwrite because the existing save is damaged or incompatible. Export or recover the existing save, or use the explicit Reset Game action before starting over. Original data was preserved. '+error.message)}
 }
 storage.setItem(SAVE_KEY,serialized);try{storage.removeItem(RESET_MARKER_KEY)}catch{}mirrorSaveToIndexedDb(serialized);
 try{new OfflineMultiplayerPersistence({storage}).queueSnapshot(normalized)}catch{}
 return true;
}
export function deleteSave(storage=safeStorage()){for(const key of [SAVE_KEY,PREVIOUS_KEY,'buy-the-block.save.v12',...LEGACY_SAVE_KEYS])storage?.removeItem(key);try{storage?.setItem(RESET_MARKER_KEY,'1')}catch{}}
export function encodeSave(state){return JSON.stringify({app:'BUY_THE_BLOCK',formatVersion:1,exportedAt:new Date().toISOString(),save:validateSaveCandidate(state)},null,2);}
export function decodeSave(text){
 let data;try{data=JSON.parse(String(text))}catch{throw new Error('The selected file is not valid JSON.')}
 const candidate=data?.app==='BUY_THE_BLOCK'?data.save:data;
 try{return validateSaveCandidate(candidate)}catch(error){throw new Error('The selected file is not a valid BUY THE BLOCK save: '+error.message)}
}
