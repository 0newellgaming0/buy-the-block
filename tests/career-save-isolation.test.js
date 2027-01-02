import test from 'node:test';
import assert from 'node:assert/strict';
import {GameEngine} from '../src/core/game.js';
import {FallbackStorage} from '../src/core/persistence.js';
import {createInitialState} from '../src/core/state.js';

test('NGNCM silently records cheat activation and the player level on the current career only',()=>{
 const storage=new FallbackStorage(),engine=new GameEngine({storage});
 engine.state.player.progression.level=7;
 assert.equal(engine.setSetting('cheatMode',true),true);
 assert.deepEqual(engine.state.ngncm,{name:'ngncm',cheatEnabled:true,status:'cheat enabled',playerLevelAtEnable:7,enabledAt:engine.state.ngncm.enabledAt});
 assert.equal(engine.state.ngncm.playerLevelAtEnable,7);
 const marker=structuredClone(engine.state.ngncm);
 engine.setSetting('cheatMode',false);
 assert.deepEqual(engine.state.ngncm,marker,'turning cheat mode off does not erase the current career record');
 const reopened=new GameEngine({storage});
 assert.deepEqual(reopened.state.ngncm,marker,'the same career retains its own marker after reload');
});
test('new career slots are independent and do not inherit another career NGNCM marker',()=>{
 const storage=new FallbackStorage(),engine=new GameEngine({storage});
 engine.state.player.progression.level=9;engine.state.player.cash=12345;engine.setSetting('cheatMode',true);
 const firstId=engine.listCareerSlots().find(x=>x.active).id,marker=structuredClone(engine.state.ngncm);
 const secondId=engine.createCareerSlot('Second Career');
 assert.equal(engine.listCareerSlots().length,2);
 assert.equal(engine.listCareerSlots().find(x=>x.id===secondId).active,true);
 assert.equal(engine.state.ngncm.cheatEnabled,false);
 assert.equal(engine.state.settings.cheatMode,false);
 engine.state.player.cash=54321;engine.save();
 engine.switchCareerSlot(firstId);
 assert.equal(engine.state.player.cash,12345);
 assert.deepEqual(engine.state.ngncm,marker);
 engine.switchCareerSlot(secondId);
 assert.equal(engine.state.player.cash,54321);
 assert.equal(engine.state.ngncm.cheatEnabled,false);
});
test('imported saves clear NGNCM metadata and cheat mode rather than inheriting the source marker',()=>{
 const storage=new FallbackStorage(),engine=new GameEngine({storage});
 const imported=createInitialState();imported.player.cash=7777;imported.settings.cheatMode=true;imported.ngncm={name:'ngncm',cheatEnabled:true,status:'cheat enabled',playerLevelAtEnable:25,enabledAt:'2027-01-01T00:00:00.000Z'};
 assert.equal(engine.importSave(JSON.stringify(imported)),true);
 assert.equal(engine.state.player.cash,7777);
 assert.equal(engine.state.settings.cheatMode,false);
 assert.deepEqual(engine.state.ngncm,{name:'ngncm',cheatEnabled:false,status:null,playerLevelAtEnable:null,enabledAt:null});
});
