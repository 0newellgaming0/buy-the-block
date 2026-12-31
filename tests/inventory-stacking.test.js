import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState} from '../src/core/state.js';
import {ITEMS} from '../src/content/catalogs/rpg.js';
import {addInventoryCopy,buyItem,inventoryCapacity,inventoryLoad,removeInventoryCopy} from '../src/systems/inventory.js';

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
 const other=ITEMS.filter(x=>x.id!=='apple'&&x.type!=='material').slice(0,11);
 s.inventory.items=[{id:'apple',qty:12},...other.map(x=>({id:x.id,qty:1}))];
 assert.equal(inventoryLoad(s),12);
 const apple=ITEMS.find(x=>x.id==='apple');assert.ok(apple);
 assert.match(buyItem(s,'apple'),/added to your inventory/);
 assert.equal(s.inventory.items.find(x=>x.id==='apple').qty,13);
 assert.equal(inventoryLoad(s),12);
});
test('buying a new item type is rejected when all unique-item slots are occupied',()=>{
 const s=createInitialState();s.player.progression.level=99;s.player.cash=1000000;
 const chosen=ITEMS.filter(x=>x.type!=='material').slice(0,12);
 s.inventory.items=chosen.map(x=>({id:x.id,qty:1}));
 const candidate=ITEMS.find(x=>x.type!=='material'&&!chosen.some(row=>row.id===x.id));
 if(!candidate)return;
 assert.equal(inventoryLoad(s),12);
 assert.throws(()=>buyItem(s,candidate.id),/carrying capacity is full/);
});
