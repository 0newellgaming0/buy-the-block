import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {iconMarkup} from '../src/ui/icons.js';

test('Player Profile directory uses semantic system-atlas artwork instead of text labels',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 const css=await readFile(new URL('../styles.css',import.meta.url),'utf8');
 const sectionStart=app.indexOf(' const sections=[',app.indexOf('function renderPlayerProfileAndHospital'));
 const sectionEnd=app.indexOf(' ];',sectionStart);
 assert.ok(sectionStart>=0&&sectionEnd>sectionStart,'player profile directory section definitions must exist');
 const definitions=app.slice(sectionStart,sectionEnd);
 for(const icon of ['player-portrait','people-group','city-skyline','street-crew','hospital','bank','materials','neighborhood','city-map']){
  assert.ok(definitions.includes("'"+icon+"'"),'missing semantic profile icon '+icon);
  const markup=iconMarkup(icon,'ui-icon profile-section-artwork');
  assert.match(markup,new RegExp('system-image-icon--'+icon));
  assert.doesNotMatch(markup,/>[^<]+</,'icon markup must not render text labels');
 }
 const profileRule=css.match(/\.profile-directory-icon \.profile-section-artwork\{([^}]*)\}/)?.[1]||'';
 assert.match(profileRule,/background-image:url\('\.\/assets\/system\/system-icons\.webp'\)/);
 assert.doesNotMatch(profileRule,/background-position\s*:/,'profile-specific styles must not override the atlas cell position');
});

test('visible application version matches package version and forces a new PWA cache generation',async()=>{
 const pkg=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const builder=await readFile(new URL('../scripts/build-pwa.mjs',import.meta.url),'utf8');
 assert.equal(pkg.version,'1.2.49');
 assert.match(html,new RegExp('BUY THE BLOCK '+pkg.version));
 assert.match(html,new RegExp('>'+pkg.version+'</a>'));
 assert.match(html,new RegExp('docs/releases/v'+pkg.version+'\\.md'));
 assert.match(sw,/const CACHE_NAME='buy-the-block-1\.2\.43-shell-v22'/,'build:pages regenerates the service-worker cache name for the new package version');
});
