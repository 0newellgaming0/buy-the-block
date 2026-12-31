import test from 'node:test';
import assert from 'node:assert/strict';
import { BUSINESS_LISTINGS } from '../src/content/catalogs/businesses.js';
import { MISSION_TEMPLATES, LOCATIONS, TASKS, SUPPLIES } from '../src/content/catalogs/mission-pack.js';
test('mission and business catalogs are populated', () => {
  for (const rows of [BUSINESS_LISTINGS,MISSION_TEMPLATES,LOCATIONS,TASKS,SUPPLIES]) assert.ok(Array.isArray(rows) && rows.length>0);
});
test('business listing identifiers are unique and economy values are valid', () => {
  const ids=BUSINESS_LISTINGS.map(x=>x.id);
  assert.equal(new Set(ids).size,ids.length);
  for(const x of BUSINESS_LISTINGS){assert.ok(x.id);assert.ok(Number.isFinite(x.price)&&x.price>=0);assert.ok(Number.isFinite(x.incomePerHour)&&Number.isFinite(x.costPerHour));}
});
