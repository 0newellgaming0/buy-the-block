import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {iconMarkup} from '../src/ui/icons.js';

test('Player Profile directory uses semantic icons or supplied building artwork instead of text labels',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 const css=await readFile(new URL('../styles.css',import.meta.url),'utf8');
 const sectionStart=app.indexOf(' const sections=[',app.indexOf('function renderPlayerProfileAndHospital'));
 const sectionEnd=app.indexOf(' ];',sectionStart);
 assert.ok(sectionStart>=0&&sectionEnd>sectionStart,'player profile directory section definitions must exist');
 const definitions=app.slice(sectionStart,sectionEnd);
 for(const icon of ['player-portrait','people-group','city-skyline','street-crew','hospital','bank','materials','neighborhood','city-map']){
  assert.ok(definitions.includes("'"+icon+"'"),'missing semantic profile icon '+icon);
  const markup=iconMarkup(icon,'ui-icon profile-section-artwork');
  assert.ok(markup.includes('system-image-icon--'+icon)||markup.includes('building-store-art'));
  assert.doesNotMatch(markup,/>[^<]+</,'icon markup must not render text labels');
 }
 const profileRule=css.match(/\.profile-directory-icon \.profile-section-artwork\{([^}]*)\}/)?.[1]||'';
 assert.doesNotMatch(profileRule,/background-image\s*:\s*url/,'profile icons must not depend on a raster sprite atlas');
 assert.match(css,/\.system-image-icon--player-portrait::before\{content:'👤'\}/,'profile portrait uses the approved emoji glyph');
 assert.match(css,/\.system-image-icon--people-group::before\{content:'👥'\}/,'profile contacts icon uses the approved emoji glyph');
 assert.doesNotMatch(css,/system-icons\.webp/,'removed sprite atlas must have no remaining CSS references');
});

test('visible application version matches package version and forces a new PWA cache generation',async()=>{
 const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const lock=JSON.parse(await readFile(new URL('../package-lock.json',import.meta.url),'utf8'));
 const gdd=await readFile(new URL('../docs/GAME_DESIGN_DOCUMENT.md',import.meta.url),'utf8');
 const builder=await readFile(new URL('../scripts/build-pwa.mjs',import.meta.url),'utf8');
 const sw=await readFile(new URL('../sw.js',import.meta.url),'utf8');
 assert.match(pkg.version,/^[0-9]+[.][0-9]+[.][0-9]+$/);
 assert.equal(lock.version,pkg.version);
 assert.equal(lock.packages[''].version,pkg.version);
 assert.match(gdd,new RegExp(pkg.version+' Addendum'));
 assert.match(gdd,/Business directory navigation/);
 assert.match(gdd,/Save persistence and overwrite protection/);
 assert.match(html,new RegExp('BUY THE BLOCK '+pkg.version));
 assert.match(html,new RegExp('>'+pkg.version+'</a>'));
 assert.match(html,/docs\/GAME_DESIGN_DOCUMENT\.md/);
 assert.match(builder,/const expected='buy-the-block-'\+packageInfo\.version\+'-shell-v'\+targetVersion/,'build:pages derives cache name from package version and explicit refresh version');
 assert.ok(sw.includes('buy-the-block-'+pkg.version+'-shell-v'),'service-worker cache name matches package version');
 for(const asset of ['assets/environments/street.webp','assets/environments/underground.webp','src/content/catalogs/location-artwork.js','docs/releases/v1.2.50.md'])assert.ok(sw.includes(asset),'service worker precaches '+asset);
});
