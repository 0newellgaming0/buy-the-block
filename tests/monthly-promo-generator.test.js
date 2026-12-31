import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';

test('monthly promotion generator creates one correctly formatted UTC code and is idempotent',()=>{
 const dir=mkdtempSync(join(tmpdir(),'btb-monthly-promo-'));
 const catalog=join(dir,'promotions.js');
 try{
  writeFileSync(catalog,'export const MONTHLY_PROMOTIONS = [];\\n');
  const script=resolve(process.cwd(),'scripts/generate-monthly-promo.mjs');
  const env={...process.env,PROMO_CATALOG_PATH:catalog};
  execFileSync(process.execPath,[script],{env,stdio:'pipe'});
  const read=()=>JSON.parse(readFileSync(catalog,'utf8').match(/export const MONTHLY_PROMOTIONS = (\\[[\\s\\S]*\\]);?\\s*$/)[1]);
  const first=read();
  assert.equal(first.length,1);
  assert.match(first[0].code,/^[A-Z][a-z]{2}\\.\\d{4}\\.[A-Za-z]+$/);
  assert.equal(first[0].rewardTokens,8);
  assert.equal(Date.parse(first[0].expiresAt),Date.UTC(first[0].year,first[0].month,0,23,59,59));
  execFileSync(process.execPath,[script],{env,stdio:'pipe'});
  assert.equal(read().length,1,'a second run must not generate a duplicate for the same UTC month');
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('monthly workflow uses real GitHub token interpolation for checkout and PR creation',()=>{
 const workflow=readFileSync(resolve(process.cwd(),'.github/workflows/monthly-promo-code.yml'),'utf8');
 assert.equal([...workflow.matchAll(/\\$\\{\\{ secrets\\.GITHUB_TOKEN \\}\\}/g)].length,2);
 assert.doesNotMatch(workflow,/\\\\\\$\\{\\{/);
 assert.match(workflow,/contents: write/);
 assert.match(workflow,/pull-requests: write/);
});
