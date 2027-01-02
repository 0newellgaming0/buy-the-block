import test from 'node:test';
import assert from 'node:assert/strict';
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
 const state=createInitialState();state.player.cash=100000;state.player.progression.level=99;state.player.progression.streetRep=100;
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
 const improved=createInitialState();improved.player.cash=100000;improved.player.progression.level=99;improved.player.progression.streetRep=100;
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
 const baselineFareAmount=Number(baselineFare.match(/\\((\\d+) fare\\)/)?.[1]||0);
 const improvedFareAmount=Number(improvedFare.match(/\\((\\d+) fare\\)/)?.[1]||0);
 assert.ok(improvedFareAmount<baselineFareAmount,`transit-stop improvement should reduce the local fare: ${baselineFare} vs ${improvedFare}`);
});
test('locked neighborhoods cannot receive improvements before their progression requirements',()=>{
 const state=createInitialState();state.player.cash=100000;
 assert.throws(()=>purchaseNeighborhoodImprovement(state,'uptown|street-lighting'),/Unlock Uptown/i);
 assert.equal(state.player.cash,100000);
});
