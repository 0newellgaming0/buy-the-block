import test from 'node:test';
import assert from 'node:assert/strict';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';
import {createInitialState} from '../src/core/state.js';

test('business catalog entries have gameplay descriptions rather than image explanations',()=>{
 assert.ok(BUSINESS_LISTINGS.length>0);
 for(const business of BUSINESS_LISTINGS){
  assert.equal(typeof business.description,'string',`${business.name} needs a description`);
  assert.ok(business.description.trim().length>=40,`${business.name} needs a useful business description`);
  assert.doesNotMatch(business.description,/image|represented by|shown in this picture/i,`${business.name} description must describe the business, not its artwork`);
 }
});
test('Newell Lumber Mill is described as a production business',()=>{
 const mill=BUSINESS_LISTINGS.find(x=>x.id==='newell-sawmill');
 assert.ok(mill);
 assert.match(mill.description,/lumber|wood|timber|plank/i);
});

test('a new career does not start owning the neighborhood corner store',()=>{
 const state=createInitialState();
 assert.equal(state.business,null);
 assert.deepEqual(state.businessAssets,[]);
});
