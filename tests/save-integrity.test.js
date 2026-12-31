import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, normalizeState } from '../src/core/state.js';
import { SAVE_VERSION } from '../src/core/constants.js';
import { decodeSave, encodeSave } from '../src/core/persistence.js';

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
