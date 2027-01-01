import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createInitialState } from '../src/core/state.js';
import { buyTradeGood, sellTradeGood } from '../src/systems/underground-market.js';

test('street-market and trade-good profile interfaces expose quantity controls for both trade directions', async () => {
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /qtyId='trade-qty-'\+g\.id/);
  assert.match(app, /data-action="buyTradeGood" data-value="\$\{g\.id\}" data-quantity-input="\$\{qtyId\}"/);
  assert.match(app, /data-action="sellTradeGood" data-value="\$\{g\.id\}" data-quantity-input="\$\{qtyId\}"/);
  assert.match(app, /profile-trade-qty-\$\{item\.id\}/);
  assert.match(app, /act\(action\.dataset\.action,value,quantity\)/);
});

test('trade-good quantity selection purchases and sells the requested stack size', () => {
  const state = createInitialState();
  state.player.progression.level = 99;
  state.player.cash = 100000;
  const goodId = 'street-supply';
  const before = state.player.cash;
  buyTradeGood(state, goodId, 4);
  assert.equal(state.inventory.items.find(row => row.id === goodId)?.qty, 4);
  assert.ok(state.player.cash < before);
  sellTradeGood(state, goodId, 3);
  assert.equal(state.inventory.items.find(row => row.id === goodId)?.qty, 1);
});
