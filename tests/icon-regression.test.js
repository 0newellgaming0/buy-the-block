import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,access} from 'node:fs/promises';
import {NAVIGATION_ICON_MAP,PAGE_SECTION_ICON_MAP,SYSTEM_ICON_MAP,ICON_IDS,ICON_GLYPHS,iconMarkup} from '../src/ui/icons.js';
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
test('navigation and system icon maps resolve to crisp emoji glyphs',async()=>{
 const html=await read('index.html');
 for(const id of ICON_IDS){assert.ok(ICON_GLYPHS[id],'Missing glyph '+id);assert.match(iconMarkup(id),/emoji-icon/);}
 for(const key of Object.keys(NAVIGATION_ICON_MAP))assert.ok(ICON_GLYPHS[NAVIGATION_ICON_MAP[key]],'Missing navigation glyph '+key);
 for(const key of Object.keys(SYSTEM_ICON_MAP))assert.ok(ICON_GLYPHS[SYSTEM_ICON_MAP[key]],'Missing system glyph '+key);
 assert.match(html,/data-tab="player-profile">👤 Player Profile/);
 assert.match(html,/data-tab="forestry">🌲 Forestry & Lumber/);
});
test('player profile sections retain their original emoji icons',async()=>{
 const app=await read('src/app.js');
 for(const glyph of ['👤','📊','⭐','⚔️','❤️','💰','🎒','🤝','🏡','📈'])assert.ok(app.includes(glyph),'Missing profile emoji '+glyph);
});
test('section icon headings have mappings and render through emoji fallback',async()=>{
 const app=await read('src/app.js');const module=await read('src/ui/section-artwork.js');
 assert.ok(Object.keys(PAGE_SECTION_ICON_MAP).length>=40);
 assert.match(app,/function pageSectionIcon/);
 assert.match(module,/section-artwork-fallback/);
 assert.doesNotMatch(module,/\\.svg|spritesheet/);
});
test('removed vector sprite assets and blurry icon sprite are not present',async()=>{
 const files=(await readdir(new URL('assets/catalog/',root))).filter(x=>x.endsWith('.svg'));
 assert.deepEqual(files,[]);
 await assert.rejects(access(new URL('assets/system/system-icons.webp',root)));
 const styles=await read('styles.css');
 assert.doesNotMatch(styles,/system-icons\\.webp|system-image-icon/);
});
test('all image references in primary catalog modules resolve to repository assets',async()=>{
 const paths=['src/content/catalogs/rpg.js','src/content/catalogs/businesses.js','src/content/catalogs/progression-assets.js','src/content/catalogs/forestry.js','src/content/catalogs/manifest-expansions.js'];
 const missing=new Set();
 for(const path of paths){const source=await read(path);for(const match of source.matchAll(/(?:\\.\\/|\\/)?assets\\/[A-Za-z0-9_./ -]+\\.(?:png|svg|webp|jpe?g|glb)/gi)){const asset=match[0].replace(/^\\.\\//,'').replace(/^\\//,'');try{await access(new URL(asset,root));}catch{missing.add(asset);}}}
 assert.deepEqual([...missing],[]);
});
