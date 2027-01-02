import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';const dir='.github/workflows',files=fs.readdirSync(dir).filter(x=>x.startsWith('btb-')&&x.endsWith('.yml')),read=x=>fs.readFileSync(dir+'/'+x,'utf8');
test('exactly 20 additive workflows have names, triggers and jobs',()=>{assert.equal(files.length,20);for(const f of files){const y=read(f);assert.match(y,/^name:[ 	]*.+/m,f);assert.match(y,/^on:[ 	]*$/m,f);assert.match(y,/^jobs:[ 	]*$/m,f);assert.match(y,/^[ 	]{2}[a-z0-9_-]+:[ 	]*$/m,f);}});
test('four GitHub Projects workflows are present',()=>{for(const f of ['btb-project-bootstrap.yml','btb-project-contract.yml','btb-project-progress-report.yml','btb-project-sync.yml'])assert.ok(files.includes(f));assert.match(read('btb-project-bootstrap.yml'),/workflow_dispatch/);assert.match(read('btb-project-sync.yml'),/issues:|pull_request:|workflow_run:/);});
test('six progressive QA groups map to executable npm scripts',()=>{const suites=JSON.parse(fs.readFileSync('scripts/qa/optional-suites.json','utf8')).suites,pkg=JSON.parse(fs.readFileSync('package.json','utf8'));assert.equal(Object.keys(suites).length,6);for(const [group,s] of Object.entries(suites))for(const command of s.commands)assert.ok(pkg.scripts[command],group+': '+command);});

test('monthly promotion refreshes the PWA cache when its precached catalog changes',()=>{
 const build=fs.readFileSync('scripts/build-pwa.mjs','utf8'),monthly=fs.readFileSync('.github/workflows/monthly-promo-code.yml','utf8');
 assert.match(build,/--force-cache-refresh/);
 assert.match(monthly,/npm run build:pwa -- --force-cache-refresh/);
 assert.match(monthly,/git add src\/content\/catalogs\/monthly-promotions\.js sw\.js/);
 assert.match(monthly,/push:/);
});
