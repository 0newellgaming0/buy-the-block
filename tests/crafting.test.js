import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {createInitialState} from '../src/core/state.js';
import {ITEMS,WEAPONS} from '../src/content/catalogs/rpg.js';
import {LAB_RECIPES} from '../src/content/catalogs/underground-market.js';
import {CRAFT_RECIPES,CRAFTING_PROFILES,craftItem} from '../src/systems/inventory.js';

const catalog=[...ITEMS,...WEAPONS];
const craftable=catalog.filter(item=>item.type!=='material');

test('every non-material item has one modular recipe and lab outputs stay in lab production',()=>{
 const recipesByOutput=new Map();
 for(const recipe of CRAFT_RECIPES)recipesByOutput.set(recipe.output,(recipesByOutput.get(recipe.output)||0)+1);
 assert.equal(CRAFT_RECIPES.length,craftable.length);
 for(const item of craftable)assert.equal(recipesByOutput.get(item.id),1,`missing or duplicate recipe for ${item.id}`);
 const labOutputs=new Set(LAB_RECIPES.map(recipe=>recipe.output));
 assert.ok(CRAFT_RECIPES.every(recipe=>!labOutputs.has(recipe.output)));
 assert.ok(Object.keys(CRAFTING_PROFILES).length>=8,'recipe profiles remain modular and expandable');
 assert.equal(CRAFT_RECIPES.find(x=>x.output==='clean-water-case').station,'Beverage bench');
 assert.equal(CRAFT_RECIPES.find(x=>x.output==='first-aid-refill').station,'Medical bench');
 assert.equal(CRAFT_RECIPES.find(x=>x.output==='phone-charger').station,'Electronics bench');
 assert.equal(CRAFT_RECIPES.find(x=>x.output==='sports-wraps').station,'Training-equipment bench');
 assert.equal(CRAFT_RECIPES.find(x=>x.output==='repair-kit').station,'Repair workshop');
});

test('recipes use valid marketplace materials, positive quantities and available item artwork',()=>{
 const materials=new Map(ITEMS.filter(item=>item.type==='material').map(item=>[item.id,item]));
 for(const recipe of CRAFT_RECIPES){
  assert.ok(recipe.station&&recipe.category,recipe.output);
  assert.ok(Object.keys(recipe.materials).length>0,recipe.output);
  for(const [id,amount] of Object.entries(recipe.materials)){
   assert.equal(materials.has(id),true,`${recipe.output} references non-material ${id}`);
   assert.ok(Number.isInteger(amount)&&amount>0,`${recipe.output} has invalid quantity for ${id}`);
  }
  const output=catalog.find(item=>item.id===recipe.output);
  assert.ok(output?.image, `${recipe.output} has no item image`);
  assert.equal(existsSync(resolve(process.cwd(),output.image.startsWith('/')?output.image.slice(1):output.image)),true,`missing artwork for ${recipe.output}`);
 }
});

test('crafting consumes the exact ingredients and adds one output item',()=>{
 const state=createInitialState();state.player.progression.level=99;state.inventory.items=[];
 const recipe=CRAFT_RECIPES.find(item=>item.output==='apple');
 assert.ok(recipe);
 for(const [id,amount] of Object.entries(recipe.materials))state.inventory.items.push({id,qty:amount});
 const before=state.inventory.items.reduce((sum,row)=>sum+row.qty,0);
 assert.match(craftItem(state,recipe.id),/crafted successfully/);
 assert.equal(state.inventory.items.find(row=>row.id==='apple')?.qty,1);
 for(const id of Object.keys(recipe.materials))assert.equal(state.inventory.items.some(row=>row.id===id),false);
 assert.equal(state.inventory.items.reduce((sum,row)=>sum+row.qty,0),before-Object.values(recipe.materials).reduce((sum,n)=>sum+n,0)+1);
 assert.match(state.events[0].text,/Kitchen/);
});

test('failed crafting is atomic and does not consume partial ingredients',()=>{
 const state=createInitialState();state.player.progression.level=99;state.inventory.items=[{id:'food-stock',qty:1}];
 const recipe=CRAFT_RECIPES.find(item=>item.output==='family-meal');
 const before=structuredClone(state.inventory.items);
 assert.throws(()=>craftItem(state,recipe.id),/You need/);
 assert.deepEqual(state.inventory.items,before);
 assert.equal(state.inventory.items.some(row=>row.id===recipe.output),false);
});
