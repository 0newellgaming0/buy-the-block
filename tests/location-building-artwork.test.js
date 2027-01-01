import test from 'node:test';
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');

test('Scope the Scene and Hit the Block use matching supplied location and building artwork',async()=>{
 const html=await read('index.html');
 const paths=[
  'assets/commercial-property-business-locations/store_pharmacy.png',
  'assets/commercial-property-business-locations/store_bank.png',
  'assets/commercial-property-business-locations/store_smallKiosk.png',
  'assets/industrial-construction/store_cementFactory.png',
  'assets/commercial-property-business-locations/store_officeBuilding01.png',
  'assets/commercial-property-business-locations/store_warehouseShop.png',
  'assets/environments/underground.webp',
  'assets/industrial-construction/store_ironFactory.png',
  'assets/forestry-lumber/store_sawmillUS.png',
  'assets/commercial-property-business-locations/store_company01_PLACE.png',
  'assets/commercial-property-business-locations/store_smallGroceryStore.png',
  'assets/road-vehicles/store_charger.png',
  'assets/environments/street.webp',
  'assets/environments/track.webp',
  'assets/property-housing/store_rentalProperty.png',
  'assets/tools-furniture-auto-parts/store_officeDesk01.png'
 ];
 for(const path of paths){assert.ok(html.includes(path),'Missing rendered location artwork '+path);await access(new URL(path,root));}
 const hitBlock=html.slice(html.indexOf('id="panel-work"'),html.indexOf('</section>',html.indexOf('id="panel-work"')));
 for(const key of ['opportunities','missions','employment','underground','gangs','labs','forestry','businesses','marketplace','car-racing']){
  const card=hitBlock.slice(hitBlock.indexOf(key)-100,hitBlock.indexOf(key)+300);
  assert.match(card,/<img src="assets\//,key+' must render actual artwork instead of a system glyph');
 }
 const hospital=html.slice(html.indexOf('id="city-hospital"'),html.indexOf('id="city-neighborhoods"'));
 const bank=html.slice(html.indexOf('id="city-bank"'),html.indexOf('</section>',html.indexOf('id="city-bank"')));
 assert.match(hospital,/store_pharmacy\.png/);
 assert.match(bank,/store_bank\.png/);
});

test('location directory cards no longer use generic system glyphs where supplied building artwork exists',async()=>{
 const html=await read('index.html');
 const scope=html.slice(html.indexOf('id="panel-scope-scene"'),html.indexOf('</section>',html.indexOf('id="panel-scope-scene"')));
 for(const id of ['locations','car-racing','horse-racing','education','real-estate','home-upgrades']){
  const at=scope.indexOf('data-open-tab="'+id+'"');
  assert.notEqual(at,-1,id+' directory card exists');
  assert.match(scope.slice(at,at+280),/<img src="assets\//,id+' must use supplied artwork');
 }
});
