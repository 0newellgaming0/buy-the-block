import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createInitialState} from '../src/core/state.js';
import {ITEMS,WEAPONS,VEHICLES} from '../src/content/catalogs/rpg.js';
import {LAB_RECIPES} from '../src/content/catalogs/underground-market.js';
import {CRAFT_RECIPES,CRAFTING_PROFILES,craftItem} from '../src/systems/inventory.js';

const catalog=[...ITEMS,...WEAPONS];
const craftableIds=new Set(CRAFT_RECIPES.map(recipe=>recipe.output));

test('only explicitly approved manufactured goods are craftable; purchase-only products stay in the marketplace',()=>{
 const recipesByOutput=new Map();
 for(const recipe of CRAFT_RECIPES)recipesByOutput.set(recipe.output,(recipesByOutput.get(recipe.output)||0)+1);
 assert.equal(recipesByOutput.size,CRAFT_RECIPES.length,'no duplicate recipe outputs');
 for(const output of craftableIds)assert.equal(recipesByOutput.get(output),1,`missing or duplicate recipe for ${output}`);
 const labOutputs=new Set(LAB_RECIPES.map(recipe=>recipe.output));
 assert.ok(CRAFT_RECIPES.every(recipe=>!labOutputs.has(recipe.output)));
 assert.ok(Object.keys(CRAFTING_PROFILES).length>=8,'recipe profiles remain modular and expandable');
 for(const id of ['phone-basic','premium-phone','clean-water-case','phone-charger','first-aid-refill','energy-drink','electrolyte-powder','conditioning-kit']) {
  assert.equal(craftableIds.has(id),false,`${id} must remain purchase-only`);
  assert.ok(catalog.some(item=>item.id===id),`${id} remains in the item catalog`);
 }
 for(const id of ['apple','meal-pack','family-meal','recovery-meal','sports-wraps','repair-kit','toolkit']) {
  assert.equal(craftableIds.has(id),true,`${id} should have a crafting recipe`);
 }
 assert.equal(CRAFT_RECIPES.find(x=>x.output==='sports-wraps').station,'Training-equipment bench');
 assert.equal(CRAFT_RECIPES.find(x=>x.output==='repair-kit').station,'Repair workshop');
 const basicPhone=ITEMS.find(item=>item.id==='phone-basic'),premiumPhone=ITEMS.find(item=>item.id==='premium-phone');
 assert.equal(basicPhone.image,'/assets/catalog/phone-basic.webp');
 assert.equal(premiumPhone.image,'/assets/catalog/premium-phone.webp');
 assert.equal(existsSync(resolve(process.cwd(),'assets/catalog/phone-basic.webp')),true);
 assert.equal(existsSync(resolve(process.cwd(),'assets/catalog/premium-phone.webp')),true);
 assert.ok(CRAFT_RECIPES.every(recipe=>recipe.icon===null),'recipe cards must use artwork, not emoji');
 for(const id of ['bandage-roll','gauze-wrap','sports-wrap','folding-chair','side-table','bookshelf','workbench','storage-crate','hammer','wrench','screwdriver','hand-saw','cordless-drill','breakfast-sandwich','barbecue-plate','baked-goods-box','fruit-cup']) {
  assert.ok(craftableIds.has(id),`manifest extension ${id} must have a recipe`);
 }
 const lootIds=['salvage-crate','lumber-offcuts','steel-scrap-cache','tool-roll-cache','vehicle-parts-cache'];
 for(const id of lootIds){
  const loot=ITEMS.find(item=>item.id===id);
  assert.ok(loot?.foundOnly,`${id} should be loot-only`);
  assert.equal(craftableIds.has(id),false,`${id} must not be a crafting output`);
 }
 for(const path of ['src/content/catalogs/rpg.js','src/content/catalogs/manifest-expansions.js','src/systems/gang-warfare.js','src/systems/inventory.js','src/systems/specialty-store.js']){
  const source=readFileSync(resolve(process.cwd(),path),'utf8');
  const artworkSource=path.endsWith('manifest-expansions.js')?source.replaceAll('🪵','').replaceAll('🪴','').replaceAll('🌱','').replaceAll('🧪','').replaceAll('🪚',''):source;
  assert.doesNotMatch(artworkSource,/\p{Emoji_Presentation}/u,`${path} must not use unapproved emoji artwork in catalog or system data`);
  if(path.endsWith('manifest-expansions.js'))assert.deepEqual([...source.matchAll(/iconEmoji:"([^"]+)"/g)].map(match=>match[1]),['🪵','🪴','🌱','🧪','🪚'],'only the five explicitly approved catalog fallback emojis may be present');
 }
 const spriteManifest=JSON.parse(readFileSync(resolve(process.cwd(),'assets/catalog/sprite-manifest.json'),'utf8'));
 assert.equal(spriteManifest.sprites.length,35);
 assert.ok(spriteManifest.sprites.every(sprite=>sprite.image&&sprite.view&&sprite.cell.width===256&&sprite.cell.height===256));
 for(const item of catalog.filter(item=>item.image?.includes('sprite-atlas.svg'))) {
  const atlas=item.image.split('#')[0].replace(/^\//,'');
  assert.equal(existsSync(resolve(process.cwd(),atlas)),true,`missing sprite atlas for ${item.id}`);
  assert.match(item.image,/#view-[a-z0-9-]+$/,`missing stable sprite view for ${item.id}`);
 }

 assert.deepEqual(catalog.filter(item=>Object.hasOwn(item,'icon')).map(item=>item.id),[],'marketplace item and weapon catalogs must not supply emoji artwork');
 const vehicleAtlas=resolve(process.cwd(),'assets/catalog/vehicle-sprite-atlas.svg');
 assert.equal(existsSync(vehicleAtlas),true);
 for(const id of ['pickup-truck','motorcycle','work-van','performance-sedan','box-truck']) {
  const vehicle=VEHICLES.find(row=>row.id===id);
  assert.ok(vehicle?.image?.includes('#view-'),`missing sprite image for ${id}`);
 }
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
  assert.equal(existsSync(resolve(process.cwd(),output.image.startsWith('/')?output.image.slice(1).split('#')[0]:output.image.split('#')[0])),true,`missing artwork for ${recipe.output}`);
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
