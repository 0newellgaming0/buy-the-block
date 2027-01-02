import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
const builder=readFileSync(new URL('../scripts/build-pwa.mjs',import.meta.url),'utf8');

test('Pages builds force a service-worker cache refresh for changed same-path assets',()=>{
 assert.match(pkg.scripts['build:pages'],/build:pwa -- --force-cache-refresh/);
 assert.match(builder,/process\.argv\.includes\('--force-cache-refresh'\)/);
 assert.match(builder,/const targetVersion=forceCacheRefresh\?version\+1:version/);
});
