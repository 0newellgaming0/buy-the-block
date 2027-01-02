import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {ICON_ASSET_MAP,hasIcon,NAVIGATION_ICON_MAP,PAGE_SECTION_ICON_MAP} from '../src/ui/icons.js';

test('every registered icon resolves to a rendered CSS icon asset',()=>{
 const css=readFileSync('styles.css','utf8');
 for(const [name,asset] of Object.entries(ICON_ASSET_MAP)){
  assert.ok(hasIcon(name),`Icon is not registered: ${name}`);
  assert.ok(css.includes('.system-image-icon--'+asset),`Icon renderer is missing for ${name} → ${asset}`);
 }
});
test('navigation and page-section icon references resolve through the shared icon registry',()=>{
 for(const [name,icon] of Object.entries(NAVIGATION_ICON_MAP))assert.ok(hasIcon(icon),`Missing navigation icon ${name}: ${icon}`);
 for(const [name,icon] of Object.entries(PAGE_SECTION_ICON_MAP))assert.ok(hasIcon(icon),`Missing page-section icon ${name}: ${icon}`);
 assert.ok(PAGE_SECTION_ICON_MAP['Import or export a companion link'],'FS25 Companion section must have a registered icon');
 assert.ok(PAGE_SECTION_ICON_MAP['Neighborhood Improvements'],'Neighborhood Improvements must have a registered icon');
 assert.ok(PAGE_SECTION_ICON_MAP['Satellite Overview Maps'],'Satellite maps must have a registered icon');
});

test('tracked image bytes remain identical to the reviewed asset baseline',()=>{
 const baseline=JSON.parse(readFileSync('docs/development/asset-integrity-baseline.json','utf8'));
 assert.equal(baseline.schema,'buy-the-block.asset-integrity-baseline');
 assert.ok(Array.isArray(baseline.assets)&&baseline.assets.length===baseline.total,'asset baseline is complete');
 const changed=[];
 for(const asset of baseline.assets){
  assert.ok(existsSync(asset.path),`Baseline image is missing: ${asset.path}`);
  const actual=execFileSync('git',['hash-object',asset.path],{encoding:'utf8'}).trim();
  if(actual!==asset.sha)changed.push({path:asset.path,expected:asset.sha,actual});
 }
 assert.deepEqual(changed,[],'Existing image files must not be replaced or edited without an explicit baseline update');
});
