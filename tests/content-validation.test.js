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

import { readFile, access } from 'node:fs/promises';
test('service worker precache entries resolve to repository files', async () => {
  const source=await readFile(new URL('../sw.js',import.meta.url),'utf8');
  const match=source.match(/const PRECACHE_URLS=(\\[[\\s\\S]*?\\]);/);
  assert.ok(match,'Precache manifest is present');
  const entries=JSON.parse(match[1]);
  assert.ok(entries.length>0);
  assert.equal(new Set(entries).size,entries.length,'Precache entries are unique');
  for(const entry of entries) await access(new URL('../'+entry,import.meta.url));
});
