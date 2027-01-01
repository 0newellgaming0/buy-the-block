import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GameEngine} from '../src/core/game.js';
import {ensureHousing,HOUSING_CATALOG} from '../src/systems/property.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';
import {FORESTRY_ASSETS,WORLD_ASSET_CATALOG} from '../src/content/catalogs/uploaded-assets.js';
import {ITEMS} from '../src/content/catalogs/rpg.js';
import {CRAFT_RECIPES} from '../src/systems/inventory.js';
import {iconMarkup} from '../src/ui/icons.js';
import {createInitialState} from '../src/core/state.js';

test('XP changes are saved even when the general autosave setting is disabled',()=>{
 const values=new Map();let writes=0;
 const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>{values.set(key,String(value));writes++;},removeItem:key=>values.delete(key)};
 const engine=new GameEngine({storage});
 engine.state.player.characterClassChosen=true;
 engine.state.settings.autoSave=false;
 const before=Number(engine.state.player.progression.xp)||0;
 engine.act('chopWood');
 assert.ok(Number(engine.state.player.progression.xp)>before);
 assert.ok(writes>0,'XP-changing action must persist a save');
});

test('housing addresses use four- or five-digit street numbers and building artwork',()=>{
 const state=createInitialState();const housing=ensureHousing(state);
 for(const home of housing.properties){
  assert.match(home.address,/^\d{4,5} .+$/);
  assert.ok(home.image,'owned residence should retain an image');
  if(home.id!=='grandmas-house')assert.doesNotMatch(home.image,/store_rentalProperty/i);
 }
 for(const home of HOUSING_CATALOG.filter(x=>x.image&&x.id!=='grandmas-house')){
  assert.doesNotMatch(home.image,/store_rentalProperty/i);
 }
});

test('sawmill is a business and not a forestry site machine',()=>{
 const sawmill=BUSINESS_LISTINGS.find(x=>x.id==='newell-sawmill');
 assert.ok(sawmill);
 assert.equal(sawmill.image,'/assets/commercial-property-business-locations/store_carpentry.png');
 assert.ok(FORESTRY_ASSETS.some(x=>x.file==='store_sawmill.png'));
 assert.ok(WORLD_ASSET_CATALOG.some(x=>x.file==='store_sawmill.png'&&x.worldType==='forestry-log-stack'));
 assert.ok(sawmill.assetId);
});

test('broken trees are loot materials used by carpentry recipes, not placeable site props',()=>{
 for(const id of ['broken-tree-01','broken-tree-02']){
  const item=ITEMS.find(x=>x.id===id);
  assert.ok(item);
  assert.equal(item.foundOnly,true);
  assert.equal(item.type,'material');
 }
 assert.ok(!WORLD_ASSET_CATALOG.some(x=>/treeBroken/i.test(x.file)));
 const workbench=CRAFT_RECIPES.find(x=>x.id==='crafted-workbench');
 const bookshelf=CRAFT_RECIPES.find(x=>x.id==='crafted-bookshelf');
 assert.equal(workbench?.materials?.['broken-tree-01'],1);
 assert.equal(bookshelf?.materials?.['broken-tree-02'],1);
});

test('building navigation icons render supplied building PNG artwork',()=>{
 for(const key of ['house','flask','store','tag','coins-stack']){
  assert.ok(iconMarkup(key).includes('<img src="/assets/'));
 }
});

test('app persists on page hide and displays current residence artwork in Home Operations',()=>{
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 assert.ok(app.includes("addEventListener('pagehide',()=>engine.persist())"));
 assert.ok(app.includes('visibilitychange'));
 assert.ok(app.includes('home-operations-artwork'));
 assert.ok(app.includes('catalogIcon(home)'));
});
