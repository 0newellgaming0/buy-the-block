import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeededRandom, createSimulationClock, createSimulationContext } from '../src/core/determinism.js';
test('seeded random streams repeat exactly', () => {
  const a=createSeededRandom(42), b=createSeededRandom(42);
  assert.deepEqual(Array.from({length:20},a), Array.from({length:20},b));
});
test('different seeds produce different streams', () => {
  assert.notDeepEqual(Array.from({length:5},createSeededRandom(1)), Array.from({length:5},createSeededRandom(2)));
});
test('simulation clock advances only when instructed', () => {
  const clock=createSimulationClock(100);
  assert.equal(clock.now(),100); assert.equal(clock.advance(50),150); assert.throws(()=>clock.advance(-1),RangeError);
});
test('simulation context exposes deterministic seed and clock', () => {
  const context=createSimulationContext({seed:7,startAt:10});
  assert.equal(context.seed,7); assert.equal(context.now(),10); assert.equal(context.advance(5),15);
});
