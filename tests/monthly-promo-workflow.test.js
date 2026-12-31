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
});

test('monthly promotion generator creates a Month.Year.Word code once per UTC month',()=>{
 const directory=mkdtempSync(join(tmpdir(),'btb-promo-'));
 try{
  const path=join(directory,'monthly-promotions.js');
  writeFileSync(path,'export const MONTHLY_PROMOTIONS = [];\n');
  const run=()=>spawnSync(process.execPath,['scripts/generate-monthly-promo.mjs'],{encoding:'utf8',env:{...process.env,PROMO_CATALOG_PATH:path}});
  const first=run();assert.equal(first.status,0,first.stderr);
  const source=readFileSync(path,'utf8');
  const match=source.match(/export const MONTHLY_PROMOTIONS = (\[[\s\S]*\]);\s*$/);
  assert.ok(match);
  const promotions=JSON.parse(match[1]);
  assert.equal(promotions.length,1);
  assert.match(promotions[0].code,/^[A-Z][a-z]{2}\.\d{4}\.[A-Z][a-z]+$/);
  assert.equal(promotions[0].rewardTokens,8);
  const second=run();assert.equal(second.status,0,second.stderr);
  const after=JSON.parse(readFileSync(path,'utf8').match(/export const MONTHLY_PROMOTIONS = (\[[\s\S]*\]);\s*$/)[1]);
  assert.equal(after.length,1);
  assert.equal(after[0].code,promotions[0].code);
 }finally{rmSync(directory,{recursive:true,force:true});}
});
