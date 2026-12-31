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
function openSaveDb(){return new Promise((resolve,reject)=>{if(!globalThis.indexedDB){reject(new Error('IndexedDB unavailable'));return;}const request=indexedDB.open(IDB_NAME,1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(IDB_STORE))request.result.createObjectStore(IDB_STORE)};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error('Could not open save database'));});}
export async function restoreIndexedDbSave(storage=null){try{const db=await openSaveDb();const records=await new Promise((resolve,reject)=>{const tx=db.transaction(IDB_STORE,'readonly'),store=tx.objectStore(IDB_STORE),primary=store.get(IDB_KEY),backup=store.get('previous');let a=null,b=null;primary.onsuccess=()=>{a=primary.result||null};backup.onsuccess=()=>{b=backup.result||null};tx.oncomplete=()=>resolve([a,b]);tx.onerror=()=>reject(tx.error)});db.close();const target=storage||globalThis.localStorage;if(!target)return false;let current=null;try{current=target.getItem(SAVE_KEY)}catch{}if(current){try{const parsed=JSON.parse(current);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))return false;}catch{}}for(const value of records){if(!value)continue;try{const parsed=JSON.parse(value);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed)){target.setItem(SAVE_KEY,value);return true;}}catch{}}return false;}catch{return false;}}
let idbWriteQueue=Promise.resolve();
function mirrorSaveToIndexedDb(serialized){idbWriteQueue=idbWriteQueue.then(()=>openSaveDb()).then(db=>new Promise((resolve,reject)=>{const tx=db.transaction(IDB_STORE,'readwrite'),store=tx.objectStore(IDB_STORE),read=store.get(IDB_KEY);read.onsuccess=()=>{if(read.result&&read.result!==serialized)store.put(read.result,'previous');store.put(serialized,IDB_KEY)};tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};tx.onabort=()=>{db.close();reject(tx.error)}})).catch(()=>{});return idbWriteQueue;}
export function safeStorage() {
  let primary = null;
  try { primary = globalThis.localStorage; } catch {}
  return new FallbackStorage(primary);
}
export function loadGame(storage=safeStorage()) {
  try { const raw=storage?.getItem(SAVE_KEY)??storage?.getItem('buy-the-block.save.v11')??storage?.getItem('buy-the-block.save.v10')??storage?.getItem('buy-the-block.save.v9')??storage?.getItem('buy-the-block.save.v8')??storage?.getItem('buy-the-block.save.v7')??storage?.getItem('buy-the-block.save.v6')??storage?.getItem('buy-the-block.save.v5')??storage?.getItem('buy-the-block.save.v4')??storage?.getItem('buy-the-block.save.v3')??storage?.getItem('buy-the-block.save.v2')??storage?.getItem('buy-the-block.save.v1'); if(!raw)return null;
    const parsed=JSON.parse(raw); if((parsed.schemaVersion||1)>SAVE_VERSION)throw new Error('This save was created by a newer game version.');
    return normalizeState(parsed);
  } catch(e) { return {error:e.message}; }
}
export function saveGame(state,storage=safeStorage()) {
  if(!storage) throw new Error('Save storage is unavailable. Your current session can continue, but progress may not persist after closing the browser.');
  const serialized=JSON.stringify(state);storage.setItem(SAVE_KEY,serialized);mirrorSaveToIndexedDb(serialized);
  // Offline queue only: no network, account linking, remote sync, or server calls.
  try { new OfflineMultiplayerPersistence({storage}).queueSnapshot(state); } catch {}
  return true;
}
export function deleteSave(storage=safeStorage()) { storage?.removeItem(SAVE_KEY); storage?.removeItem('buy-the-block.save.v12'); storage?.removeItem('buy-the-block.save.v11'); storage?.removeItem('buy-the-block.save.v10'); storage?.removeItem('buy-the-block.save.v1'); storage?.removeItem('buy-the-block.save.v8'); storage?.removeItem('buy-the-block.save.v7'); storage?.removeItem('buy-the-block.save.v6'); storage?.removeItem('buy-the-block.save.v5'); storage?.removeItem('buy-the-block.save.v4'); storage?.removeItem('buy-the-block.save.v3'); storage?.removeItem('buy-the-block.save.v2'); }

export function encodeSave(state) {
  return JSON.stringify({ app: 'BUY_THE_BLOCK', formatVersion: 1, exportedAt: new Date().toISOString(), save: state }, null, 2);
}
export function decodeSave(text) {
  let data; try { data = JSON.parse(String(text)); } catch { throw new Error('The selected file is not valid JSON.'); }
  const candidate = data?.app === 'BUY_THE_BLOCK' ? data.save : data;
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate) || !candidate.player || !candidate.settings) throw new Error('This file does not contain a valid BUY THE BLOCK save.');
  if ((Number(candidate.schemaVersion) || 1) > SAVE_VERSION) throw new Error('This save was created by a newer game version.');
  return normalizeState(candidate);
}
