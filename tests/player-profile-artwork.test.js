import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

test('every dedicated player profile section renders its assigned WebP system artwork',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 const css=await readFile(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(app,/directory\.innerHTML=sections\.map\(\(\[id,icon,title,desc\]\)=>[\s\S]*?iconMarkup\(icon,'ui-icon profile-section-artwork'\)/);
 assert.match(app,/profile-detail-image">\$\{iconMarkup\(meta\[1\],'ui-icon profile-detail-artwork'\)\}/);
 assert.doesNotMatch(app,/<span class="icon-tile">\$\{meta\[1\]\}<\/span>/);
 assert.match(css,/\.profile-detail-artwork\{[^}]*background-image/s);
 assert.match(css,/\.system-image-icon\{[^}]*system-icons\.webp/s);
});
