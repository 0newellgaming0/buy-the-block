import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');
test('section artwork uses restored emoji glyphs and no generated vector sprite sheets',async()=>{
 const module=await read('src/ui/section-artwork.js');
 const icons=await read('src/ui/icons.js');
 const app=await read('src/app.js');
 assert.match(module,/section-artwork-fallback/);
 assert.doesNotMatch(module,/\.svg|marketplace-items-spritesheet/);
 assert.match(icons,/ICON_GLYPHS=ICON_EMOJI_MAP/);
 assert.match(app,/sectionArtworkMarkup\(iconId,iconMarkup/);
});
