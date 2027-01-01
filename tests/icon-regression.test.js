import test from 'node:test';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFile,readdir,access} from 'node:fs/promises';
import {NAVIGATION_ICON_MAP,PAGE_SECTION_ICON_MAP,SYSTEM_ICON_MAP,ICON_IDS,ICON_GLYPHS} from '../src/ui/icons.js';
import {SECTION_ARTWORK,SECTION_ARTWORK_FALLBACKS} from '../src/ui/section-artwork.js';
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
test('navigation targets all have restored graphical icon mappings',async()=>{
 const html=await read('index.html');const app=await read('src/app.js');
 const targets=[...html.matchAll(/data-(?:tab|open-tab|city-open)="([^"]+)"/g),...app.matchAll(/data-city-open="([^"]+)"/g)].map(m=>m[1]).filter(key=>!key.startsWith('${'));
 const missing=[...new Set(targets)].filter(key=>!NAVIGATION_ICON_MAP[key]);assert.deepEqual(missing,[]);
 for(const key of new Set(targets))assert.ok(ICON_GLYPHS[NAVIGATION_ICON_MAP[key]],'Missing graphical glyph: '+key);
});
test('all city subsystems and source system modules have icon coverage',async()=>{
 const locations=await read('src/content/catalogs/locations.js');const pages=[...locations.matchAll(/page:'([^']+)'/g)].map(m=>m[1]);
 for(const page of pages)assert.ok(NAVIGATION_ICON_MAP[page],'Missing city subsystem icon: '+page);
 const files=(await readdir(new URL('src/systems/',root))).filter(name=>name.endsWith('.js'));
 const missing=files.map(name=>name.slice(0,-3)).filter(name=>!SYSTEM_ICON_MAP[name]&&!['forestry-preview','imported-assets'].includes(name));assert.deepEqual(missing,[]);
 for(const [name,id] of Object.entries(SYSTEM_ICON_MAP))assert.ok(ICON_GLYPHS[id],'Missing graphical glyph for '+name);
});
test('page section icon registry has valid graphical assignments',async()=>{
 assert.ok(Object.keys(PAGE_SECTION_ICON_MAP).length>=40);assert.equal(PAGE_SECTION_ICON_MAP['Home operations'],'house');
 for(const [label,id] of Object.entries(PAGE_SECTION_ICON_MAP))assert.ok(ICON_GLYPHS[id],'Missing section glyph: '+label);
 const html=await read('index.html');const headings=[...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map(m=>m[1].replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim()).filter(Boolean);
 const missing=[...new Set(headings)].filter(label=>!PAGE_SECTION_ICON_MAP[label]);assert.deepEqual(missing,[]);
});

test('every page section uses original high-resolution artwork or one of exactly eight compact glyph fallbacks',async()=>{
 const sectionIcons=[...new Set(Object.values(PAGE_SECTION_ICON_MAP))];
 const missing=sectionIcons.filter(id=>!Object.hasOwn(SECTION_ARTWORK,id));
 assert.deepEqual(missing,[],'Every section icon must resolve to artwork or an explicit fallback');
 assert.equal(Object.keys(SECTION_ARTWORK_FALLBACKS).length,8,'Exactly eight section images lack a suitable large source');
 assert.ok(Object.values(SECTION_ARTWORK_FALLBACKS).every(value=>value==='compact'),'Unavailable section art must retain a compact glyph, never an enlarged sprite or emoji');
 assert.deepEqual(Object.keys(SECTION_ARTWORK_FALLBACKS).filter(id=>SECTION_ARTWORK[id]!==null),[]);
 for(const [id,entry] of Object.entries(SECTION_ARTWORK)){
  if(entry===null){assert.ok(SECTION_ARTWORK_FALLBACKS[id],'Missing approved fallback: '+id);continue;}
  assert.ok(['vector','vehicle','marketplace'].includes(entry.source),'Unknown artwork source: '+id);
  if(entry.source==='marketplace'){
   assert.ok(Number.isInteger(entry.column)&&entry.column>=0&&entry.column<4);
   assert.ok(Number.isInteger(entry.row)&&entry.row>=0&&entry.row<4);
  }else assert.match(entry.sprite,/^[a-z0-9-]+$/);
 }
 const html=await read('src/ui/section-artwork.js');
 const styles=await read('styles.css');
 await access(new URL('assets/source/marketplace-items-spritesheet.png',root));
 const itemAtlas=await read('assets/catalog/item-crafting-sprite-atlas.svg');
 const vehicleAtlas=await read('assets/catalog/vehicle-sprite-atlas.svg');
 for(const [id,entry] of Object.entries(SECTION_ARTWORK)){
  if(!entry||entry.source==='marketplace')continue;
  const atlas=entry.source==='vehicle'?vehicleAtlas:itemAtlas;
  assert.ok(atlas.includes('id="view-'+entry.sprite+'"'),'Missing '+entry.source+' sprite for '+id+': '+entry.sprite);
 }
 assert.match(html,/marketplace-items-spritesheet/);
 assert.match(styles,/\.section-artwork-marketplace[^{]*\{[^}]*background-size:400% 400%/);
 assert.match(styles,/\.section-artwork-marketplace[^{]*\{[^}]*background-position:var\(--artwork-x\) var\(--artwork-y\)/);
});


test('original source sprite sheets remain byte-for-byte unchanged',async()=>{
 const originals={
  'assets/source/marketplace-items-spritesheet.png':'ae872f61299c7d7d222015716903bbfc78debbba',
  'assets/catalog/item-crafting-sprite-atlas.svg':'62f859e78e02b3338bc560d53940485375c1fa7e',
  'assets/catalog/vehicle-sprite-atlas.svg':'16c13d8906b0b5c83d2126c22f2aaabff03ae073',
 };
 for(const [path,expected] of Object.entries(originals)){
  const bytes=await readFile(new URL(path,root));
  const header=Buffer.from('blob '+bytes.length+'\0');
  const actual=createHash('sha1').update(Buffer.concat([header,bytes])).digest('hex');
  assert.equal(actual,expected,'Original artwork must remain byte-for-byte intact: '+path);
 }
});

test('neighborhood improvements section has an explicit graphical icon mapping',async()=>{
 const app=await read('src/app.js');
 assert.match(app,/'city-neighborhood':\['wrench'\]/,'Neighborhood improvements must retain its dedicated wrench artwork mapping');
 assert.ok(ICON_GLYPHS.wrench,'Neighborhood improvements must resolve to a graphical icon');
});

test('original navigation artwork remains intact while system icons serve supplemental UI',async()=>{
 const html=await read('index.html');const app=await read('src/app.js');
 const navStart=html.indexOf('<nav class="tabs');const navEnd=html.indexOf('</nav>',navStart);
 const nav=navStart>=0&&navEnd>=0?html.slice(navStart,navEnd+6):'';
 assert.ok(nav.includes('data-tab="assets">🏡 Home'));
 assert.ok(nav.includes('data-tab="inventory">🎒 Inventory'));
 assert.ok(nav.includes('data-tab="forestry">🌲 Forestry & Lumber'));
 assert.ok(nav.includes('data-tab="player-profile">👤 Player Profile'));
 assert.match(app,/\['overview','👤'/);
 assert.match(app,/\['attributes','📊'/);
 assert.match(app,/\['combat','⚔️'/);
 assert.match(app,/\['health','❤️'/);
 assert.doesNotMatch(app,/\['overview','USER'/);
 assert.match(app,/function pageSectionIcon\([^)]*\)\{[^}]*return sectionArtworkMarkup\(iconId,iconMarkup\(iconId,'ui-icon page-section-svg'\)\)/,'Section artwork must use the dedicated large-artwork renderer');
 assert.ok(app.includes("import {sectionArtworkMarkup} from './ui/section-artwork.js'"),'Dedicated section artwork renderer must be imported');
});
test('original catalog and interface image assets remain present and contain no text artwork',async()=>{
 const paths=['index.html','src/app.js','src/content/catalogs/rpg.js','src/content/catalogs/businesses.js','src/content/catalogs/progression-assets.js','src/content/catalogs/forestry.js'];const missing=new Set();
 for(const path of paths){const source=await read(path);for(const match of source.matchAll(/(?:\.\/|\/)?assets\/[A-Za-z0-9_./-]+\.(?:png|svg|webp|jpe?g|glb)/gi)){const asset=match[0].replace(/^\.\//,'').replace(/^\//,'');if(asset.startsWith('assets/environments/forestry/'))continue;try{await access(new URL(asset,root));}catch{missing.add(asset);}}}
 assert.deepEqual([...missing],[]);
 const catalog=await readdir(new URL('assets/catalog/',root));
 for(const name of catalog.filter(x=>x.endsWith('.svg'))){const source=await read('assets/catalog/'+name);assert.doesNotMatch(source,/<text(?:\s|>)/i,'Catalog artwork must not contain embedded text: '+name);}
 for(const id of ICON_IDS)assert.ok(ICON_GLYPHS[id],'Missing graphical glyph: '+id);
});
test('GitHub Pages uploads dist and bypasses Jekyll',async()=>{
 const workflow=await read('.github/workflows/release-deploy.yml');const prepare=await read('scripts/prepare-pages.mjs');
 assert.match(workflow,/actions\/configure-pages@v5/);assert.match(workflow,/actions\/upload-pages-artifact@v3[\s\S]*?path: \.\/dist/);
 assert.match(workflow,/actions\/deploy-pages@v4/);assert.doesNotMatch(workflow,/jekyll-build-pages/);assert.match(prepare,/\.nojekyll/);
 assert.match(workflow,/workflow_run:/);assert.ok(workflow.includes('workflows: ["Gameplay CI"]'));
 assert.ok(workflow.includes("conclusion == 'success'"));assert.ok(workflow.includes('branches: [main]'));
 assert.ok(workflow.includes("workflow_run.head_sha || github.sha"));
});
test('release workflow publishes the complete source workspace separately',async()=>{
 const workflow=await read('.github/workflows/release-deploy.yml');const packager=await read('scripts/package-workspace.mjs');const packageJson=JSON.parse(await read('package.json'));
 assert.equal(packageJson.scripts['build:workspace'],'node scripts/package-workspace.mjs');
 assert.match(workflow,/npm run build:workspace/);assert.ok(workflow.includes('BTB_BROWSER_ROOT: artifacts/workspace/standalone'));
 assert.ok(workflow.includes('uses: actions/upload-artifact@v4'));assert.ok(workflow.includes('name: buy-the-block-development-workspace'));
 assert.ok(workflow.includes('retention-days: 30'));assert.match(packager,/sourceOutput/);assert.match(packager,/standaloneOutput/);
 assert.match(packager,/pagesOutput/);assert.ok(packager.includes('DELIVERY-MANIFEST.json'));assert.match(packager,/sourceHtmlSha256/);assert.match(packager,/github-pages/);
});
test('committed service worker identity matches package version 1.2.43',async()=>{
 const pkg=JSON.parse(await read('package.json'));const worker=await read('sw.js');const match=worker.match(/const CACHE_NAME='buy-the-block-([^']+)'/);
 assert.equal(pkg.version,'1.2.43');assert.ok(match);assert.equal(match[1].split('-shell-')[0],pkg.version);
});

test('release version is synchronized across package, app shell, README and service worker',async()=>{
 const pkg=JSON.parse(await read('package.json'));const html=await read('index.html');const readme=await read('README.md');const worker=await read('sw.js');
 const footer=html.match(/<footer>([\s\S]*?)<\/footer>/)?.[1]||'';
 const pwaBuild=await read('scripts/build-pwa.mjs');const pagesBuild=await read('scripts/prepare-pages.mjs');const workspaceBuild=await read('scripts/package-workspace.mjs');
 assert.ok(pwaBuild.includes("'docs/releases'"),'PWA precache must include release notes');
 assert.ok(pagesBuild.includes("'docs/releases'"),'Pages build must include release notes');
 assert.ok(workspaceBuild.includes("'docs/releases'"),'Standalone package must include release notes');
 assert.ok(worker.includes('docs/releases/v'+pkg.version+'.md'),'Service worker must precache the matching release notes');
 for(const path of ['docs/releases/v1.2.41.md','src/systems/forestry-preview.js','src/ui/section-artwork.js'])assert.ok(worker.includes(path),'Service worker must precache '+path);
 assert.ok(footer.includes(pkg.version),'Visible footer must show the canonical package version');
 assert.ok(footer.includes('docs/releases/v'+pkg.version+'.md'),'Footer must link to the matching release notes');
 await access(new URL('docs/releases/v'+pkg.version+'.md',root));
 assert.match(html,new RegExp('BUY THE BLOCK '+pkg.version));
 assert.match(readme,new RegExp('^# BUY THE BLOCK '+pkg.version+'\\s*$','m'));
 assert.match(worker,new RegExp("const CACHE_NAME='buy-the-block-"+pkg.version.replaceAll('.','\\.')+"-shell-"));
});


test('runtime icons use the restored emoji glyphs and never load the blurry system sprite',async()=>{
 const icons=await read('src/ui/icons.js');const styles=await read('styles.css');const app=await read('src/app.js');
 assert.match(icons,/export const ICON_GLYPHS=ICON_EMOJI_MAP/);
 assert.match(icons,/return '<span class="'\+className\+' emoji-icon/);
 assert.doesNotMatch(styles,/system-icons\.webp|system-image-icon/);
 assert.doesNotMatch(app,/system-image-icon/);
});
