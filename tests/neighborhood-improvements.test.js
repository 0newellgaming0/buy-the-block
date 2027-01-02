import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createInitialState} from '../src/core/state.js';
import {getNeighborhoodImprovementCatalog,getNeighborhoodImprovementEffects,purchaseNeighborhoodImprovement} from '../src/systems/neighborhood-improvements.js';
import {travel,explore} from '../src/systems/districts.js';

test('neighborhood improvements are listed as separate items with neighborhood-specific benefits',()=>{
 const state=createInitialState();
 const bottom=getNeighborhoodImprovementCatalog(state,'the-bottom');
 const market=getNeighborhoodImprovementCatalog(state,'market-row');
 assert.equal(bottom.length,6);
 assert.notEqual(bottom.find(x=>x.id==='street-lighting').localBenefit,market.find(x=>x.id==='street-lighting').localBenefit);
 assert.ok(bottom.every(x=>x.category&&x.description&&x.benefit));
});
test('purchasing an improvement records it only for the selected neighborhood',()=>{
 const state=createInitialState();state.player.cash=100000;state.player.progression.level=99;state.player.progression.streetRep=100;state.missions={mastery:{community_contract:{completed:1}}};
 const before=state.player.cash;
 const result=purchaseNeighborhoodImprovement(state,'the-bottom|street-lighting',{now:1000});
 assert.match(result,/installed in The Bottom/i);
 assert.equal(state.player.cash,before-4800);
 assert.deepEqual(state.community.neighborhoodImprovements['the-bottom'],['street-lighting']);
 assert.equal(state.community.neighborhoodImprovements['market-row'],undefined);
 assert.equal(getNeighborhoodImprovementCatalog(state,'the-bottom').find(x=>x.id==='street-lighting').owned,true);
 assert.equal(getNeighborhoodImprovementCatalog(state,'market-row').find(x=>x.id==='street-lighting').owned,false);
 assert.throws(()=>purchaseNeighborhoodImprovement(state,'the-bottom|street-lighting'),/already installed/i);
});
test('local improvement effects affect exploration and destination travel',()=>{
 const baseline=createInitialState();baseline.player.cash=100000;baseline.player.progression.level=99;baseline.player.progression.streetRep=100;
 const improved=createInitialState();improved.player.cash=100000;improved.player.progression.level=99;improved.player.progression.streetRep=100;improved.missions={mastery:{community_contract:{completed:3},logistics_run:{completed:3}}};
 purchaseNeighborhoodImprovement(improved,'the-bottom|community-garden');
 purchaseNeighborhoodImprovement(improved,'market-row|transit-stop');
 assert.equal(getNeighborhoodImprovementEffects(improved,'the-bottom').greenSpace,10);
 assert.equal(getNeighborhoodImprovementEffects(improved,'market-row').transitAccess,12);
 baseline.player.energy=100;improved.player.energy=100;baseline.player.hunger=80;improved.player.hunger=80;
 const original=Math.random;Math.random=()=>.99;
 try{explore(baseline);explore(improved);}finally{Math.random=original;}
 assert.equal(baseline.player.hunger,77);
 assert.equal(improved.player.hunger,75);
 const baselineFare=travel(baseline,'market-row');
 const improvedFare=travel(improved,'market-row');
 const baselineFareAmount=Number(baselineFare.match(/\((\d+) fare\)/)?.[1]||0);
 const improvedFareAmount=Number(improvedFare.match(/\((\d+) fare\)/)?.[1]||0);
 assert.ok(improvedFareAmount<baselineFareAmount,`transit-stop improvement should reduce the local fare: ${baselineFare} vs ${improvedFare}`);
});
test('locked neighborhoods cannot receive improvements before their progression requirements',()=>{
 const state=createInitialState();state.player.cash=100000;
 assert.throws(()=>purchaseNeighborhoodImprovement(state,'uptown|street-lighting'),/Unlock Uptown/i);
 assert.equal(state.player.cash,100000);
});

test('neighborhood improvements use separate stacked directory, item view and purchase pages',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 assert.match(html,/id="city-neighborhood-improvements" data-city-page="neighborhood-improvements"/);
 assert.match(html,/id="city-neighborhood-improvement-detail" data-city-page="neighborhood-improvement-detail"/);
 assert.match(html,/id="city-neighborhood-improvement-purchase" data-city-page="neighborhood-improvement-purchase"/);
 assert.match(app,/data-neighborhood-improvements=/);
 assert.match(app,/data-neighborhood-improvement-view=/);
 assert.match(app,/data-neighborhood-improvement-purchase/);
 assert.match(app,/data-action="purchaseNeighborhoodImprovement"/);
 assert.doesNotMatch(html,/id="neighborhood-improvement-directory"[^>]*><details/);
});

test('neighborhood projects are mission-first and cannot be purchased before existing assignment mastery',()=>{
 const state=createInitialState();state.player.cash=100000;state.player.progression.level=99;state.player.progression.streetRep=100;state.missions={mastery:{}};
 assert.throws(()=>purchaseNeighborhoodImprovement(state,'the-bottom|street-lighting'),/Hustle & Opportunity/i);
 assert.equal(state.player.cash,100000);
 state.missions.mastery.community_contract={completed:1};
 assert.match(purchaseNeighborhoodImprovement(state,'the-bottom|street-lighting'),/installed/i);
});
