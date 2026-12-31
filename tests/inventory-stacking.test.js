import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState} from '../src/core/state.js';
import {addInventoryCopy,buyItem,inventoryCapacity,inventoryLoad,removeInventoryCopy} from '../src/systems/inventory.js';
import {buyTradeGood} from '../src/systems/underground-market.js';

test('inventory capacity counts distinct item types rather than units',()=>{
 const s=createInitialState();s.inventory.items=[{id:'wood-logs',qty:250},{id:'wood-planks',qty:80},{id:'wood-boards',qty:40}];
 assert.equal(inventoryLoad(s),3);assert.equal(inventoryCapacity(s),12);
});
test('adding and removing copies changes stack quantity without changing slot usage',()=>{
 const s=createInitialState();s.inventory.items=[{id:'wood-logs',qty:1}];
 addInventoryCopy(s,'wood-logs');addInventoryCopy(s,'wood-logs');
 assert.equal(s.inventory.items.length,1);assert.equal(s.inventory.items[0].qty,3);assert.equal(inventoryLoad(s),1);
 assert.equal(removeInventoryCopy(s,'wood-logs'),true);assert.equal(s.inventory.items[0].qty,2);assert.equal(inventoryLoad(s),1);
});
test('buying an existing stack remains allowed at full unique-item capacity',()=>{
 const s=createInitialState();s.player.progression.level=99;s.player.cash=1000000;
 s.inventory.items=[{id:'apple',qty:12},...Array.from({length:11},(_,i)=>({id:'other-type-'+i,qty:1}))];
 assert.equal(inventoryLoad(s),12);
 assert.match(buyItem(s,'apple'),/added to your inventory/);
 assert.equal(s.inventory.items.find(x=>x.id==='apple').qty,13);
 assert.equal(inventoryLoad(s),12);
});
test('buying a new item type is rejected when all unique-item slots are occupied',()=>{
 const s=createInitialState();s.player.progression.level=99;s.player.cash=1000000;
 s.inventory.items=Array.from({length:12},(_,i)=>({id:'occupied-type-'+i,qty:1}));
 assert.equal(inventoryLoad(s),12);
 assert.throws(()=>buyItem(s,'apple'),/carrying capacity is full/);
});

test('trade-good purchases stack by item type and do not consume extra slots for quantity',()=>{
 const s=createInitialState();s.player.progression.level=99;s.player.cash=1000000;
 s.inventory.items=[{id:'night-dust',qty:10},...Array.from({length:11},(_,i)=>({id:'other-type-'+i,qty:1}))];
 assert.equal(inventoryLoad(s),12);
 assert.match(buyTradeGood(s,'night-dust',5),/Purchased Night Dust/);
 assert.equal(s.inventory.items.find(x=>x.id==='night-dust').qty,15);
 assert.equal(inventoryLoad(s),12);
});
test('trade-good purchases reject a new item type when all unique slots are occupied',()=>{
 const s=createInitialState();s.player.progression.level=99;s.player.cash=1000000;
 s.inventory.items=Array.from({length:12},(_,i)=>({id:'occupied-type-'+i,qty:1}));
 assert.throws(()=>buyTradeGood(s,'night-dust',1),/carrying capacity is full/);
});
