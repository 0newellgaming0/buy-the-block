import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

test('overlay installer accepts the live 1.2.x contract in dry-run mode',()=>{
 const target=fs.mkdtempSync(path.join(os.tmpdir(),'btb-overlay-target-'));
 try{
  const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
  fs.writeFileSync(path.join(target,'package.json'),JSON.stringify(pkg));
  for(const d of ['src','tests','scripts','docs','wiki','assets'])fs.mkdirSync(path.join(target,d));
  const run=spawnSync(process.execPath,['scripts/install-qa-overlay.mjs','--target',target,'--dry-run'],{encoding:'utf8'});
  assert.equal(run.status,0,(run.stdout||'\\n')+(run.stderr||''));
  assert.ok(run.stdout.includes('Target verified: buy-the-block '+pkg.version));
 }finally{fs.rmSync(target,{recursive:true,force:true});}
});
