import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,access} from 'node:fs/promises';
import {NAVIGATION_ICON_MAP,PAGE_SECTION_ICON_MAP,SYSTEM_ICON_MAP,ICON_IDS} from '../src/ui/icons.js';
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
test('navigation targets all have registered SVG icons',async()=>{
 const html=await read('index.html');const app=await read('src/app.js');
 const targets=[...html.matchAll(/data-(?:tab|open-tab|city-open)="([^"]+)"/g),...app.matchAll(/data-city-open="([^"]+)"/g)].map(m=>m[1]).filter(key=>!key.startsWith('${'));
 const missing=[...new Set(targets)].filter(key=>!NAVIGATION_ICON_MAP[key]);assert.deepEqual(missing,[]);
 for(const key of new Set(targets))assert.ok(ICON_IDS.includes(NAVIGATION_ICON_MAP[key]),'Missing SVG symbol: '+key);
});
test('all city subsystems and source system modules have icon coverage',async()=>{
 const locations=await read('src/content/catalogs/locations.js');const pages=[...locations.matchAll(/page:'([^']+)'/g)].map(m=>m[1]);
 for(const page of pages)assert.ok(NAVIGATION_ICON_MAP[page],'Missing city subsystem icon: '+page);
 const files=(await readdir(new URL('src/systems/',root))).filter(name=>name.endsWith('.js'));
 const missing=files.map(name=>name.slice(0,-3)).filter(name=>!SYSTEM_ICON_MAP[name]);assert.deepEqual(missing,[]);
 for(const [name,id] of Object.entries(SYSTEM_ICON_MAP))assert.ok(ICON_IDS.includes(id),'Missing SVG symbol for '+name);
});
test('page section icon registry has valid, distinctive icon assignments',async()=>{
 assert.ok(Object.keys(PAGE_SECTION_ICON_MAP).length>=40);
 assert.equal(PAGE_SECTION_ICON_MAP['Home operations'],'house','Dynamically rendered Home operations card must have a graphical icon');
 for(const [label,id] of Object.entries(PAGE_SECTION_ICON_MAP))assert.ok(ICON_IDS.includes(id),'Missing section icon: '+label);
 const html=await read('index.html');const headings=[...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map(m=>m[1].replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim()).filter(Boolean);
 const missing=[...new Set(headings)].filter(label=>!PAGE_SECTION_ICON_MAP[label]);assert.deepEqual(missing,[],'Every static page-section heading needs a registered icon');
});
test('navigation icon containers render SVG artwork rather than text placeholders',async()=>{
 const html=await read('index.html');
 const containers=[...html.matchAll(/<(?:span|i)[^>]*class="[^"]*(?:scope-scene-icon|nav-toggle-icon)[^"]*"[^>]*>([\s\S]*?)<\/\w+>/g)].map(m=>m[1]);
 assert.ok(containers.length>0);for(const content of containers)assert.match(content,/<svg[\s\S]*?<use[^>]+ui-icons\.svg#/);
 const app=await read('src/app.js');assert.match(app,/return iconMarkup\(iconId/);assert.doesNotMatch(app,/\|\|'📋'/);
});
test('explicit catalog and interface image asset references resolve',async()=>{
 const paths=['index.html','src/app.js','src/content/catalogs/rpg.js','src/content/catalogs/businesses.js','src/content/catalogs/progression-assets.js','src/content/catalogs/forestry.js'];const missing=new Set();
 for(const path of paths){const source=await read(path);for(const match of source.matchAll(/(?:\.\/|\/)?assets\/[A-Za-z0-9_./-]+\.(?:png|svg|webp|jpe?g|glb)/gi)){const asset=match[0].replace(/^\.\//,'').replace(/^\//,'');try{await access(new URL(asset,root));}catch{missing.add(asset);}}}
 assert.deepEqual([...missing],[]);const sprite=await read('assets/icons/ui-icons.svg');for(const id of ICON_IDS)assert.ok(sprite.includes('<symbol id="'+id+'"'),'Missing SVG artwork: '+id);
});
test('GitHub Pages uploads dist and bypasses Jekyll',async()=>{
 const workflow=await read('.github/workflows/release-deploy.yml');const prepare=await read('scripts/prepare-pages.mjs');
 assert.match(workflow,/actions\/configure-pages@v5/);assert.match(workflow,/actions\/upload-pages-artifact@v3[\s\S]*?path: \.\/dist/);assert.match(workflow,/actions\/deploy-pages@v4/);
 assert.doesNotMatch(workflow,/jekyll-build-pages/);assert.match(prepare,/\.nojekyll/);
 assert.match(workflow,/workflow_run:/,'Gameplay CI completion must trigger the Pages release workflow');
 assert.ok(workflow.includes('workflows: ["Gameplay CI"]'),'The Pages release must listen to Gameplay CI');
 assert.ok(workflow.includes("conclusion == 'success'"),'Failed CI must never deploy Pages');
 assert.ok(workflow.includes("head_branch == 'main'"),'Only main-branch CI may trigger deployment');
 assert.ok(workflow.includes("workflow_run.head_sha || github.sha"),'The release must verify the exact commit tested by CI');
});

test('release workflow builds and publishes the complete source workspace as a separate artifact',async()=>{
 const workflow=await read('.github/workflows/release-deploy.yml');
 const packager=await read('scripts/package-workspace.mjs');
 const packageJson=JSON.parse(await read('package.json'));
 assert.equal(packageJson.scripts['build:workspace'],'node scripts/package-workspace.mjs');
 assert.match(workflow,/npm run build:workspace/);
 assert.ok(workflow.includes('BTB_BROWSER_ROOT: artifacts/BUY_THE_BLOCK_1.2.41_DEVELOPMENT_WORKSPACE/standalone'));
 assert.ok(workflow.includes('uses: actions/upload-artifact@v4'));
 assert.ok(workflow.includes('name: buy-the-block-development-workspace'));
 assert.ok(workflow.includes('retention-days: 30'));
 assert.match(packager,/sourceOutput/);
 assert.match(packager,/standaloneOutput/);
 assert.match(packager,/pagesOutput/);
 assert.ok(packager.includes('DELIVERY-MANIFEST.json'));
 assert.match(packager,/sourceHtmlSha256/);
 assert.match(packager,/github-pages/);
});

test('committed service worker identity matches package version 1.2.41',async()=>{
 const pkg=JSON.parse(await read('package.json'));const worker=await read('sw.js');const match=worker.match(/const CACHE_NAME='buy-the-block-([^']+)'/);
 assert.equal(pkg.version,'1.2.41');assert.ok(match);assert.equal(match[1].split('-shell-')[0],pkg.version);
});