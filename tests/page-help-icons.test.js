import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {NAVIGATION_ICON_MAP,PAGE_SECTION_ICON_MAP,SYSTEM_ICON_MAP,ICON_ASSET_MAP,ICON_IDS,hasIcon,iconMarkup} from '../src/ui/icons.js';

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
 assert.throws(()=>iconMarkup('missing-icon-id'),/Missing registered icon/,'unknown icons must fail visibly instead of silently displaying an unrelated city-map icon');
});

test('all randomized building icon artwork files remain present',()=>{
 const source=ICON_ASSET_MAP;
 assert.ok(source.home&&source.house&&source.store);
 const icons=Object.keys(source).filter(id=>['home','house','store','corner-store','building','city','city-skyline','neighborhood','neighborhoods','bank','hospital','rail-yard','flask','tag','coins-stack'].includes(id));
 assert.ok(icons.length>=15);
 for(const file of ['assets/property-housing/store_residentialHouse03.png','assets/property-housing/store_residentialHouse09.png','assets/property-housing/store_townBuilding01.png','assets/property-housing/store_townBuilding02.png','assets/property-housing/store_townBuilding03.png','assets/property-housing/store_apartmentBuilding01.png','assets/property-housing/store_apartmentBuilding02.png','assets/property-housing/store_apartmentBuilding03.png','assets/commercial-property-business-locations/store_officeBuilding01.png'])assert.ok(existsSync(resolve(process.cwd(),file)),`Missing building icon artwork ${file}`);
});

test('authored gameplay guides are rendered only inside the shared collapsible help disclosure',()=>{
 const app=await import('node:fs').then(fs=>fs.readFileSync(new URL('../src/app.js',import.meta.url),'utf8'));
 const html=await import('node:fs').then(fs=>fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'));
 assert.match(app,/querySelectorAll\(':scope > \.gameplay-help-card'\)/);
 assert.match(app,/const authoredGuides=guideCards\.map/);
 assert.match(app,/guideCards\.forEach\(card=>card\.remove\(\)\)/);
 assert.match(app,/help-disclosure-content[^\n]*\$\{authoredGuides\}/);
 assert.match(app,/details class="help-disclosure"/);
 assert.equal((html.match(/class="card gameplay-help-card"/g)||[]).length,2,'all existing authored page guides are routed through the shared renderer');
});
