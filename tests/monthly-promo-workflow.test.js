import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';

test('monthly workflow uses valid token expressions and resumes an existing monthly branch',()=>{
 const workflow=readFileSync(resolve(' .github/workflows/monthly-promo-code.yml'.trim()),'utf8');
 assert.match(workflow,/token:\s*\$\{\{\s*secrets\.GITHUB_TOKEN\s*\}\}/);
 assert.match(workflow,/GH_TOKEN:\s*\$\{\{\s*secrets\.GITHUB_TOKEN\s*\}\}/);
 assert.doesNotMatch(workflow,/\\\$\{\{\s*secrets\.GITHUB_TOKEN/);
 assert.match(workflow,/git fetch origin main[\s\S]*git ls-remote[\s\S]*git checkout -B "\$BRANCH" FETCH_HEAD[\s\S]*node scripts\/generate-monthly-promo\.mjs/);
 assert.doesNotMatch(workflow,/git push --force/);
 assert.match(workflow,/cron:\s*'0 \* \* \* \*'/);
 assert.match(workflow,/MONTHLY_PROMOTIONS/);
 assert.match(workflow,/git ls-remote/);
 assert.match(workflow,/steps\.window\.outputs\.due == 'true'/);
});

test('monthly promotion generator is idempotent and uses a seven-day current-month window',()=>{
 const directory=mkdtempSync(join(tmpdir(),'btb-promo-'));
 try{
  const path=join(directory,'monthly-promotions.js');writeFileSync(path,'export const MONTHLY_PROMOTIONS = [];\n');
  const run=()=>spawnSync(process.execPath,['scripts/generate-monthly-promo.mjs'],{encoding:'utf8',env:{...process.env,PROMO_CATALOG_PATH:path,PROMO_NOW:'2027-02-01T07:55:00.000Z'}});
  const first=run();assert.equal(first.status,0,first.stderr);
  const read=()=>JSON.parse(readFileSync(path,'utf8').match(/export const MONTHLY_PROMOTIONS = (\[[\s\S]*\]);\s*$/)[1]);
  const promotions=read();assert.equal(promotions.length,1);
  assert.match(promotions[0].code,/^Feb\.2027\.[A-Z][a-z]+$/);
  assert.equal(promotions[0].startsAt,'2027-02-01T08:00:00.000Z');
  assert.equal(promotions[0].expiresAt,'2027-02-08T08:00:00.000Z');
  const second=run();assert.equal(second.status,0,second.stderr);assert.equal(read()[0].code,promotions[0].code);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
