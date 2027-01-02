import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';

function generate(now,event='workflow_dispatch'){
 const directory=mkdtempSync(join(tmpdir(),'btb-monthly-promo-'));
 const catalog=join(directory,'monthly-promotions.js');
 writeFileSync(catalog,'export const MONTHLY_PROMOTIONS = [];\n');
 try{
  execFileSync(process.execPath,[resolve('scripts/generate-monthly-promo.mjs')],{cwd:process.cwd(),env:{...process.env,PROMO_CATALOG_PATH:catalog,PROMO_NOW:now,GITHUB_EVENT_NAME:event},stdio:'pipe'});
  const source=readFileSync(catalog,'utf8'),match=source.match(/export const MONTHLY_PROMOTIONS = (\[[\s\S]*\]);/);
  assert.ok(match,'generated catalog remains valid JSON');
  return {catalog,rows:JSON.parse(match[1])};
 }finally{rmSync(directory,{recursive:true,force:true});}
}
test('scheduled monthly promotion begins at the scheduled top-of-hour and lasts exactly seven days',()=>{
 const {rows}=generate('2027-02-01T00:00:00.000Z','schedule');
 assert.equal(rows.length,1);
 const promo=rows[0];
 assert.equal(promo.startsAt,'2027-02-01T00:00:00.000Z');
 assert.equal(Date.parse(promo.expiresAt)-Date.parse(promo.startsAt),7*24*60*60*1000);
 assert.equal(promo.year,2027);assert.equal(promo.month,2);
});
test('manual monthly promotion generation starts at the next top-of-hour',()=>{
 const {rows}=generate('2027-03-01T12:14:30.000Z','workflow_dispatch');
 assert.equal(rows.length,1);
 assert.equal(rows[0].startsAt,'2027-03-01T13:00:00.000Z');
 assert.equal(Date.parse(rows[0].expiresAt)-Date.parse(rows[0].startsAt),7*24*60*60*1000);
});
