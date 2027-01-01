import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {NAVIGATION_ICON_MAP,PAGE_SECTION_ICON_MAP,SYSTEM_ICON_MAP,ICON_ASSET_MAP,ICON_IDS,hasIcon,iconMarkup} from '../src/ui/icons.js';
import {STARTING_TRAITS} from '../src/systems/player-creation.js';
import {CHARACTER_CLASSES,TRAINING_PROGRAMS} from '../src/systems/resources.js';
import {FIGHTER_ROLES} from '../src/systems/gang-warfare.js';

test('every navigation, page-section and system icon resolves to a registered visual',()=>{
 for(const [group,mapping] of Object.entries({navigation:NAVIGATION_ICON_MAP,pageSections:PAGE_SECTION_ICON_MAP,systems:SYSTEM_ICON_MAP})){
  for(const [label,id] of Object.entries(mapping)){
   assert.ok(hasIcon(id),`Missing ${group} icon "${id}" for "${label}"`);
   assert.ok(ICON_IDS.includes(id),`Icon ID list omits ${id}`);
   assert.doesNotThrow(()=>iconMarkup(id),`Icon renderer cannot render ${id}`);
  }
 }
 for(const [id,asset] of Object.entries(ICON_ASSET_MAP)){
  assert.ok(asset,`Icon ${id} has no visual asset mapping`);
  assert.ok(ICON_IDS.includes(id),`Icon ${id} is absent from the registered ID list`);
 }
 const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
 for(const asset of new Set(Object.values(ICON_ASSET_MAP)))assert.ok(css.includes('system-image-icon--'+asset),`Missing CSS visual for registered icon asset ${asset}`);
 assert.throws(()=>iconMarkup('missing-icon-id'),/Missing registered icon/,'unknown icons must fail visibly instead of silently displaying an unrelated city-map icon');
});

test('character traits, character classes, gang roles and training programs have explicit icon aliases',()=>{
 const ids=['USER',...STARTING_TRAITS.map(x=>x.icon),...Object.values(CHARACTER_CLASSES).map(x=>x.icon),...FIGHTER_ROLES.map(x=>x.icon),...TRAINING_PROGRAMS.map(x=>x.icon)];
 for(const id of ids){assert.ok(hasIcon(id),`Missing visual alias for gameplay icon ${id}`);assert.doesNotThrow(()=>iconMarkup(id),`Gameplay icon ${id} cannot render`);}
});

test('all randomized building icon artwork files remain present',()=>{
 const source=ICON_ASSET_MAP;
 assert.ok(source.home&&source.house&&source.store);
 const icons=Object.keys(source).filter(id=>['home','house','store','corner-store','building','city','city-skyline','neighborhood','neighborhoods','bank','hospital','rail-yard','flask','tag','coins-stack'].includes(id));
 assert.ok(icons.length>=15);
 for(const file of ['assets/property-housing/store_residentialHouse03.png','assets/property-housing/store_residentialHouse09.png','assets/property-housing/store_townBuilding01.png','assets/property-housing/store_townBuilding02.png','assets/property-housing/store_townBuilding03.png','assets/property-housing/store_apartmentBuilding01.png','assets/property-housing/store_apartmentBuilding02.png','assets/property-housing/store_apartmentBuilding03.png','assets/commercial-property-business-locations/store_officeBuilding01.png'])assert.ok(existsSync(resolve(process.cwd(),file)),`Missing building icon artwork ${file}`);
});

test('authored gameplay guides are rendered only inside the shared collapsible help disclosure',()=>{
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(app,/querySelectorAll\(':scope > \.gameplay-help-card'\)/);
 assert.match(app,/const authoredGuides=guideCards\.map/);
 assert.match(app,/guideCards\.forEach\(card=>card\.remove\(\)\)/);
 assert.match(app,/help-disclosure-content[^\n]*\$\{authoredGuides\}/);
 assert.match(app,/details class="help-disclosure"/);
 assert.equal((html.match(/class="card gameplay-help-card"/g)||[]).length,2,'all existing authored page guides are routed through the shared renderer');
});
