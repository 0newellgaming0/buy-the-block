import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, normalizeState } from '../src/core/state.js';
import { SAVE_VERSION } from '../src/core/constants.js';
import { decodeSave, encodeSave, loadGame, saveGame, deleteSave } from '../src/core/persistence.js';
import { GameEngine } from '../src/core/game.js';

test('current saves round-trip without losing gameplay state', () => {
  const state=createInitialState();
  state.player.cash=4321;
  state.player.progression.level=7;
  state.inventory.items.push({id:'test-item',qty:3});
  const restored=decodeSave(encodeSave(state));
  assert.equal(restored.schemaVersion,SAVE_VERSION);
  assert.equal(restored.player.cash,4321);
  assert.equal(restored.player.progression.level,7);
  assert.equal(restored.inventory.items.find(x=>x.id==='test-item').qty,3);
});

test('legacy partial saves receive safe defaults while preserving known progress', () => {
  const restored=normalizeState({
    player:{cash:120,progression:{level:4}},
    inventory:{items:[{id:'legacy-item',qty:2}]},
    settings:{}
  });
  assert.equal(restored.schemaVersion,SAVE_VERSION);
  assert.equal(restored.player.cash,120);
  assert.equal(restored.player.progression.level,4);
  assert.equal(restored.inventory.items[0].id,'legacy-item');
  assert.ok(restored.relationships && restored.missions && restored.gangs);
});

test('save import rejects malformed and unrelated JSON', () => {
  assert.throws(()=>decodeSave('{not json'),/valid JSON/);
  assert.throws(()=>decodeSave(JSON.stringify({hello:'world'})),/valid BUY THE BLOCK save/);
});

function memoryStorage(seed={}){const values=new Map(Object.entries(seed));return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key),values};}
test('save writes validate the candidate and retain the previous valid save before replacement',()=>{
 const storage=memoryStorage(),first=createInitialState();first.player.cash=1400;saveGame(first,storage);
 const second=structuredClone(first);second.player.cash=2800;saveGame(second,storage);
 assert.equal(JSON.parse(storage.getItem('buy-the-block.save.v12')).player.cash,2800);
 assert.equal(JSON.parse(storage.getItem('buy-the-block.save.v12.previous')).player.cash,1400);
 assert.throws(()=>saveGame({player:{},settings:{}},storage),/integrity check/i);
});
test('corrupt primary save is never overwritten by a new game session',()=>{
 const damaged='{broken save bytes}',storage=memoryStorage({'buy-the-block.save.v12':damaged});
 const engine=new GameEngine({storage});
 assert.ok(engine.lastError);
 assert.throws(()=>engine.save(),/Save protection is active/);
 assert.equal(storage.getItem('buy-the-block.save.v12'),damaged);
});
test('load recovers a valid previous save without accepting malformed or newer-version saves',()=>{
 const state=createInitialState();state.player.cash=7654;
 const storage=memoryStorage({'buy-the-block.save.v12':'{bad','buy-the-block.save.v12.previous':JSON.stringify(state)});
 assert.equal(loadGame(storage).player.cash,7654);
 assert.equal(storage.getItem('buy-the-block.save.v12'),storage.getItem('buy-the-block.save.v12.previous'));
 assert.equal(storage.getItem('buy-the-block.save.v12.corrupt'),'{bad');
 const future=memoryStorage({'buy-the-block.save.v12':JSON.stringify({...state,schemaVersion:SAVE_VERSION+1})});
 assert.match(loadGame(future).error,/newer game version/i);
});

test('explicit reset prevents stale IndexedDB restoration until a new save is committed',()=>{
 const storage=memoryStorage();deleteSave(storage);
 assert.equal(storage.getItem('buy-the-block.save.v12.reset'),'1');
 const fresh=createInitialState();saveGame(fresh,storage);
 assert.equal(storage.getItem('buy-the-block.save.v12.reset'),null);
});

test('NGNCM silently records cheat activation and the player level without changing gameplay state',()=>{
 const storage=memoryStorage(),engine=new GameEngine({storage});
 engine.state.player.progression.level=17;engine.state.player.cash=600;
 engine.setSetting('cheatMode',true);
 assert.equal(engine.state.ngncm.name,'ngncm');
 assert.equal(engine.state.ngncm.cheatEnabled,true);
 assert.equal(engine.state.ngncm.status,'cheat enabled');
 assert.equal(engine.state.ngncm.playerLevelAtEnable,17);
 assert.ok(engine.state.ngncm.enabledAt);
 assert.equal(engine.state.player.progression.level,17);
 assert.equal(engine.state.player.cash,600);
 engine.setSetting('cheatMode',false);
 assert.equal(engine.state.ngncm.cheatEnabled,true);
 assert.equal(engine.state.ngncm.playerLevelAtEnable,17);
 const restored=loadGame(storage);assert.equal(restored.ngncm.cheatEnabled,true);assert.equal(restored.ngncm.playerLevelAtEnable,17);
});

test('new game does not start with Neighborhood Corner Store ownership',()=>{
 const fresh=createInitialState();
 assert.equal(fresh.business,null);
 assert.equal(fresh.businessAssets.some(x=>x.id==='corner-store'),false);
});
