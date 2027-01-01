import test from 'node:test';
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';

test('dedicated player profile sections use supplied business, medical, bank and residence artwork',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 const css=await readFile(new URL('../styles.css',import.meta.url),'utf8');
 const expected={
  progression:'/assets/commercial-property-business-locations/store_officeBuilding01.png',
  health:'/assets/commercial-property-business-locations/store_pharmacy.png',
  finances:'/assets/commercial-property-business-locations/store_bank.png',
  assets:'/assets/commercial-property-business-locations/store_convenStore.png'
 };
 assert.match(app,/function profileSectionArtwork\(id,icon,className/);
 assert.match(app,/profileSectionArtwork\(id,icon,'ui-icon profile-section-artwork'\)/);
 assert.match(app,/profileSectionArtwork\(meta\[0\],meta\[1\],'ui-icon profile-detail-artwork'\)/);
 for(const path of Object.values(expected)){
  assert.ok(app.includes(path),'profile image mapping must retain '+path);
  await access(new URL('../'+path.replace(/^\//,''),import.meta.url));
 }
 assert.match(app,/store_residentialHouse03\.png/,'Assets & businesses may show a residence as well as a business');
 assert.match(css,/\.profile-section-artwork-image\{[^}]*object-fit:contain/s);
 assert.match(css,/\.profile-directory-icon \.profile-section-artwork-image/);
 assert.match(css,/\.profile-detail-image \.profile-section-artwork-image/);
 assert.doesNotMatch(css,/system-icons\.webp/);
});

test('city, locations and Hit the Block use a separate consistent page-level back row',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const css=await readFile(new URL('../styles.css',import.meta.url),'utf8');
 assert.match(html,/id="panel-locations"><div class="subpage-back-row"[\s\S]*?Scope the Scene/);
 assert.match(html,/id="panel-city"><div class="subpage-back-row"[\s\S]*?Locations/);
 assert.match(html,/id="panel-work" data-city-page="work"><div class="subpage-back-row"[\s\S]*?data-city-back/);
 assert.match(html,/id="city-opportunities" data-city-page="opportunities"><div class="subpage-back-row"[\s\S]*?data-city-back="work"/);
 assert.doesNotMatch(html,/<div class="section-head">[^<]*<button class="secondary city-back"/);
 assert.match(css,/\.subpage-back-row\{[^}]*margin:0 0 12px/s);
 assert.match(css,/\.subpage-back-button\{[^}]*display:inline-flex/s);
});
