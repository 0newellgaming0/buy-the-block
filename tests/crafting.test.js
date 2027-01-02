import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createInitialState,normalizeState} from '../src/core/state.js';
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
  const artworkSource=source;
  const allowedEmoji=new Set(['🦯','👊','🥾','🥊','🥋','🛡️','👟','🔩','🥪','🥐','🛏️','🔨','🔧','🪛','🛠️','🧰','🏕️','🔦','🪴','🌱','🧪','🐄','🧵']);
  if(path.endsWith('rpg.js')||path.endsWith('manifest-expansions.js')){
   for(const match of source.matchAll(/iconEmoji\s*:\s*['"]([^'"]+)['"]/g))assert.ok(allowedEmoji.has(match[1]),`${path} contains unapproved emoji ${match[1]}`);
  }else assert.doesNotMatch(artworkSource,/\p{Emoji_Presentation}/u,`${path} must not use unapproved emoji artwork in catalog or system data`);
 }
 assert.equal(craftableIds.has('asset-item-barrel01'),true,'uploaded storage barrel remains a supported crafting output');

 assert.deepEqual(catalog.filter(item=>Object.hasOwn(item,'icon')).map(item=>item.id),[],'marketplace item and weapon catalogs must not supply emoji artwork');
 for(const vehicle of VEHICLES.filter(row=>row.id.startsWith('asset-road-vehicle-'))) {
  assert.ok(vehicle.image&&!vehicle.image.includes('.svg'),`vehicle ${vehicle.id} must use supplied raster artwork`);
  assert.equal(existsSync(resolve(process.cwd(),vehicle.image.replace(/^\//,''))),true,`missing vehicle artwork for ${vehicle.id}`);
 }
});


test('salvaged metal is three independent inventory materials with one original image each',()=>{
 const expected=[['salvaged-steel-pallet','Sorted steel scrap pallet','store_scrapPallet.png'],['salvaged-mixed-metal-pallet','Mixed-metal salvage pallet','store_scrapPallet1.png'],['salvaged-metal-offcuts-pallet','Heavy metal offcuts pallet','store_scrapPallet2.png']];
 for(const [id,name,file] of expected){const item=ITEMS.find(x=>x.id===id);assert.ok(item,id);assert.equal(item.name,name);assert.ok(item.image?.endsWith(file));assert.equal(Array.isArray(item.images),false);assert.equal(existsSync(resolve(process.cwd(),item.image.slice(1))),true);}
 assert.equal(ITEMS.some(x=>x.id==='scrap-metal'),false,'the old single multi-image item is no longer in the playable catalog');
 const recipes=CRAFT_RECIPES.flatMap(recipe=>Object.keys(recipe.materials));
 for(const [id] of expected)assert.ok(recipes.includes(id),id+' must be used as an independently consumed recipe material');
 const migrated=normalizeState({...createInitialState(),inventory:{items:[{id:'scrap-metal',qty:8}],equipped:{}}});
 assert.equal(migrated.inventory.items.some(x=>x.id==='scrap-metal'),false);
 assert.equal(migrated.inventory.items.filter(x=>expected.some(([id])=>id===x.id)).reduce((sum,x)=>sum+x.qty,0),8,'legacy salvage quantity is preserved');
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
  assert.ok(output?.image||output?.iconEmoji, `${recipe.output} has no item image or emoji fallback`);
  if(output.image)assert.equal(existsSync(resolve(process.cwd(),output.image.startsWith('/')?output.image.slice(1).split('#')[0]:output.image.split('#')[0])),true,`missing artwork for ${recipe.output}`);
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

test('crafting categories preserve deterministic category and recipe ordering',async()=>{
 const app=readFileSync(resolve(process.cwd(),'src/app.js'),'utf8');
 assert.match(app,/const recipeGroups=new Map\(\)/);
 assert.match(app,/String\(a\.category\|\|'Other'\)\.localeCompare\(String\(b\.category\|\|'Other'\)\)/);
 assert.match(app,/crafting-category-directory/);
 assert.match(app,/recipes\.map\(recipeCard\)/);
});


test('crafting categories and individual recipes have dedicated stacked navigation pages',()=>{
 const app=readFileSync(resolve(process.cwd(),'src/app.js'),'utf8');
 assert.match(app,/data-craft-category=/,'crafting category cards open category pages');
 assert.match(app,/data-craft-recipe=/,'recipe cards open individual recipe pages');
 assert.match(app,/INDIVIDUAL CRAFTING RECIPE/,'each recipe has its own dedicated detail page');
 assert.match(app,/data-craft-category-back/,'category pages return to the crafting directory');
 assert.match(app,/data-craft-recipe-back/,'recipe pages return to their category');
 assert.match(app,/class="stacked-link-list crafting-category-directory"/,'crafting categories use vertically stacked linked cards');
 assert.match(app,/class="stacked-link-card crafting-recipe-link"/,'recipes use vertically stacked linked cards');
});

test('forestry separates machinery and assets while the Lumber Mill is purchased as a business',()=>{
 const app=readFileSync(resolve(process.cwd(),'src/app.js'),'utf8');
 const businesses=readFileSync(resolve(process.cwd(),'src/content/catalogs/businesses.js'),'utf8');
 const forestry=readFileSync(resolve(process.cwd(),'src/systems/forestry.js'),'utf8');
 const businessSystem=readFileSync(resolve(process.cwd(),'src/systems/businesses.js'),'utf8');
 const production=readFileSync(resolve(process.cwd(),'src/systems/production.js'),'utf8');
 assert.match(app,/data-timber-stand=/,'Timber stands are separate destination cards');
 assert.match(app,/data-timber-stands-back/,'each chopping location has a back navigation control');
 assert.doesNotMatch(app,/data-forestry-category|data-forestry-asset-profile/,'forestry machinery and site assets are not listed on Forestry & Lumber');
 assert.doesNotMatch(app,/data-business-profile="newell-sawmill"/,'the commercial Lumber Mill is not presented as a Forestry destination');
 assert.match(businesses,/id:'newell-sawmill',name:'Newell Lumber Mill'/);
 assert.match(businesses,/store_carpentry\.png/,'the business keeps its supplied commercial carpentry artwork');
 assert.match(production,/lumber:\[\{id:'sawn-lumber-batch'/,'commercial lumber processing is a timed factory recipe');
 assert.doesNotMatch(businessSystem,/s\.forestry\.lumberMill=/,'lumber-mill ownership is separate from Forestry state');
 const forestryMachinePurchase=forestry.slice(forestry.indexOf('export function buyForestryEquipment'),forestry.indexOf('function siteEquipmentProfile'));
 assert.doesNotMatch(forestryMachinePurchase,/sawmill/i,'sawmills are no longer purchasable as forestry work equipment');
});

test('the Home Wood Planer remains a dedicated home-improvement amenity',()=>{
 const app=readFileSync(resolve(process.cwd(),'src/app.js'),'utf8');
 const property=readFileSync(resolve(process.cwd(),'src/systems/property.js'),'utf8');
 assert.match(property,/id:'wood-planer',tier:1,name:'Home wood planer'/);
 assert.match(app,/item\.id==='wood-planer'\?'Woodworking & carpentry'/);
 assert.match(app,/data-open-home-item="'\+esc\(item\.id\)\+'"/);
});
