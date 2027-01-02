import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

test('monthly promotion generator publishes at the top of the first UTC-hour boundary and expires after seven days',()=>{
 const dir=mkdtempSync(join(tmpdir(),'btb-monthly-promo-')),catalog=join(dir,'promotions.js');
 try{
  writeFileSync(catalog,'export const MONTHLY_PROMOTIONS = [];\n');
  const script=resolve(process.cwd(),'scripts/generate-monthly-promo.mjs');
  const env={...process.env,PROMO_CATALOG_PATH:catalog,PROMO_NOW:'2027-01-02T10:43:19.000Z'};
  execFileSync(process.execPath,[script],{env,stdio:'pipe'});
  const read=()=>JSON.parse(readFileSync(catalog,'utf8').match(/export const MONTHLY_PROMOTIONS = (\[[\s\S]*\]);\s*$/)[1]);
  const first=read();assert.equal(first.length,1);
  assert.match(first[0].code,/^Jan\.2027\.[A-Z][a-z]+$/);assert.equal(first[0].rewardTokens,8);
  assert.equal(first[0].startsAt,'2027-01-02T11:00:00.000Z');
  assert.equal(first[0].createdAt,'2027-01-02T10:43:19.000Z');
  assert.equal(first[0].expiresAt,'2027-01-09T11:00:00.000Z');
  execFileSync(process.execPath,[script],{env,stdio:'pipe'});assert.equal(read().length,1);
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('monthly promotion generator can create the current month code at the next hourly boundary after a missed first-day run',()=>{
 const dir=mkdtempSync(join(tmpdir(),'btb-monthly-late-')),catalog=join(dir,'promotions.js');
 try{
  writeFileSync(catalog,'export const MONTHLY_PROMOTIONS = [];\n');
  const script=resolve(process.cwd(),'scripts/generate-monthly-promo.mjs');
  execFileSync(process.execPath,[script],{env:{...process.env,PROMO_CATALOG_PATH:catalog,PROMO_NOW:'2027-01-02T16:38:00.000Z'},stdio:'pipe'});
  const promo=JSON.parse(readFileSync(catalog,'utf8').match(/export const MONTHLY_PROMOTIONS = (\[[\s\S]*\]);\s*$/)[1])[0];
  assert.equal(promo.startsAt,'2027-01-02T17:00:00.000Z');
  assert.equal(promo.expiresAt,'2027-01-09T17:00:00.000Z');
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('monthly workflow uses real GitHub token interpolation for checkout and PR creation',()=>{
 const workflow=readFileSync(resolve(process.cwd(),'.github/workflows/monthly-promo-code.yml'),'utf8');
 assert.equal([...workflow.matchAll(/\$\{\{ secrets\.GITHUB_TOKEN \}\}/g)].length,2);
 assert.doesNotMatch(workflow,/\\\$\{\{/);
 assert.match(workflow,/contents: write/);
 assert.match(workflow,/pull-requests: write/);
});

test('scheduled monthly workflow uses its current top-of-hour boundary when GitHub runs the cron job',()=>{
 const dir=mkdtempSync(join(tmpdir(),'btb-monthly-scheduled-')),catalog=join(dir,'promotions.js');
 try{
  writeFileSync(catalog,'export const MONTHLY_PROMOTIONS = [];\n');
  const script=resolve(process.cwd(),'scripts/generate-monthly-promo.mjs');
  execFileSync(process.execPath,[script],{env:{...process.env,PROMO_CATALOG_PATH:catalog,PROMO_NOW:'2027-01-02T10:03:19.000Z',GITHUB_EVENT_NAME:'schedule'},stdio:'pipe'});
  const promo=JSON.parse(readFileSync(catalog,'utf8').match(/export const MONTHLY_PROMOTIONS = (\[[\s\S]*\]);\s*$/)[1])[0];
  assert.equal(promo.startsAt,'2027-01-02T10:00:00.000Z');
  assert.equal(promo.createdAt,'2027-01-02T10:03:19.000Z');
  assert.equal(promo.expiresAt,'2027-01-09T10:00:00.000Z');
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('the canonical monthly promotion catalog is parseable by the generator',()=>{
 const source=readFileSync(resolve(process.cwd(),'src/content/catalogs/monthly-promotions.js'),'utf8');
 const match=source.match(/export const MONTHLY_PROMOTIONS = (\\[[\\s\\S]*\\]);\\s*$/);
 assert.ok(match,'monthly promotion catalog export exists');
 assert.doesNotThrow(()=>JSON.parse(match[1]));
});
