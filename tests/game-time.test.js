import test from 'node:test';
import assert from 'node:assert/strict';
import {ownsCellphone,formatUniversalGameTime} from '../src/systems/game-time.js';

test('universal game time is available only after owning or equipping a cellphone',()=>{
 const state={inventory:{items:[],equipped:{}}};
 assert.equal(ownsCellphone(state),false);
 state.inventory.items.push({id:'phone-basic',qty:1});
 assert.equal(ownsCellphone(state),true);
 state.inventory.items=[];
 state.inventory.equipped.device='premium-phone';
 assert.equal(ownsCellphone(state),true);
});

test('universal game time is UTC and deterministic for a supplied timestamp',()=>{
 assert.equal(formatUniversalGameTime(Date.UTC(2026,11,31,23,59,5)),'2026-12-31 23:59:05 UTC');
});
