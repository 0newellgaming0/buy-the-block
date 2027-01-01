import test from 'node:test';
import assert from 'node:assert/strict';
import { NPC_STATES, transitionNpcState, createNpcMemory, rememberNpcInteraction, chooseNpcAction, selectMissionOffer, proposeWorldEvent, simulateBusinessEconomy } from '../src/systems/gameplay-intelligence.js';
import { evaluateNpcTurn } from '../src/systems/npc-director.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';
test('NPC state machine accepts valid transitions and rejects invalid ones', () => {
  assert.equal(transitionNpcState('idle','observe'), 'observe');
  assert.throws(()=>transitionNpcState('idle','engage'), /Invalid NPC transition/);
  assert.equal(NPC_STATES.length,6);
});
test('NPC memory is bounded, normalized and preserves newest interactions', () => {
  let memory=createNpcMemory({},3);
  for(let i=0;i<5;i++) memory=rememberNpcInteraction(memory,{type:'action-'+i,outcome:'observed',at:i},3);
  assert.equal(memory.tactics.length,3); assert.equal(memory.tactics[0].type,'action-2'); assert.equal(memory.tactics[2].type,'action-4');
});
test('NPC decision selection is stable under equal inputs', () => {
  const context={safety:10,urgency:90,resources:20,relationship:-10};
  assert.deepEqual(chooseNpcAction(['observe','defend','retreat'],context),chooseNpcAction(['retreat','defend','observe'],context));
});
test('legacy combat response remains compatible while exposing richer offline evaluation', () => {
  const result=evaluateNpcTurn({history:['attack','attack'],tactic:'attack',context:{safety:40,resources:50}});
  assert.equal(result.counter,'defend'); assert.equal(result.repeated,2);
  assert.ok(result.recommendedAction); assert.equal(result.memory.tactics.length,3);
});
test('mission director filters completed and locked offers, then ranks eligible offers', () => {
  const offers=[{id:'locked',minLevel:8,minReputation:20,difficulty:7},{id:'easy',minLevel:1,minReputation:0,difficulty:2},{id:'fit',minLevel:3,minReputation:5,difficulty:4}];
  assert.equal(selectMissionOffer(offers,{level:3,reputation:5},['easy']).offer.id,'fit');
  assert.equal(selectMissionOffer(offers,{level:1,reputation:0},['easy']),null);
});
test('world event director returns a deterministic event proposal', () => {
  const input={community:{condition:10,investorPressure:80},economy:{volatility:70},relationships:{publicTrust:0},seed:22};
  assert.deepEqual(proposeWorldEvent(input),proposeWorldEvent(input));
});
test('business economy simulations are deterministic and do not mutate catalog definitions', () => {
  const definitions=[{id:'shop',price:100,incomePerHour:20,costPerHour:5,raidRisk:0,blackMarket:false}];
  const before=JSON.stringify(definitions);
  const a=simulateBusinessEconomy(definitions,{days:3,seed:9});
  const b=simulateBusinessEconomy(definitions,{days:3,seed:9});
  assert.deepEqual(a,b); assert.equal(JSON.stringify(definitions),before);
  assert.equal(a.businesses[0].projectedGross,1080);
});

import { recommendMissionOffer } from '../src/systems/missions.js';
import { recommendCommunityWorldEvent } from '../src/systems/community.js';
import { previewBusinessEconomy } from '../src/systems/businesses.js';
import { recordNpcInteraction } from '../src/systems/relationships.js';
test('existing mission system can recommend an eligible generated offer', () => {
  const state={player:{progression:{level:3,streetRep:8}},missions:{offers:[{id:'existing-offer',minLevel:2,minReputation:5,difficulty:4}],completed:[],active:null}};
  assert.equal(recommendMissionOffer(state).offer.id,'existing-offer');
});
test('community event recommendation is read-only', () => {
  const state={community:{condition:20,reputation:35,investorPressure:75},market:{volatility:60}};
  const before=JSON.stringify(state);
  assert.ok(recommendCommunityWorldEvent(state,17).id);
  assert.equal(JSON.stringify(state),before);
});
test('business system exposes a read-only economy projection', () => {
  const projection=previewBusinessEconomy({days:2,seed:99,startingCash:600});
  assert.equal(projection.businesses.length,BUSINESS_LISTINGS.length);
  assert.equal(projection.days,2);
});

test('NPC memory integrates with existing relationship records and remains bounded', () => {
  const state={relationships:{businessOwners:{},people:{'npc-1':{points:18,history:[]}}}};
  for(let i=0;i<20;i++) recordNpcInteraction(state,'npc-1',{type:'conversation',outcome:'observed',at:i});
  assert.equal(state.relationships.people['npc-1'].points,18);
  assert.equal(state.relationships.people['npc-1'].aiMemory.tactics.length,12);
  assert.equal(state.relationships.people['npc-1'].aiMemory.tactics[0].at,8);
});
