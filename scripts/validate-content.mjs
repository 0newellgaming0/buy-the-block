import { readFile, readdir } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import {UPLOADED_GAMEPLAY_ASSETS,ASSET_REGISTRY_SUMMARY,COMMERCIAL_PROP_ASSETS,ROAD_VEHICLE_ASSETS,ROAD_VEHICLE_CATALOG,HOUSING_ASSET_LISTINGS,BUSINESS_ASSET_LISTINGS,INDUSTRIAL_BUSINESS_LISTINGS,UPLOADED_INVENTORY_ITEMS,CONSTRUCTION_MATERIAL_ITEMS,WORLD_ASSET_CATALOG} from '../src/content/catalogs/uploaded-assets.js';
import {ITEMS,VEHICLES} from '../src/content/catalogs/rpg.js';
import {TRAILER_CATALOG} from '../src/systems/vehicles.js';
import {HOUSING_CATALOG} from '../src/systems/property.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';
const root = process.cwd();
const failures = [], warnings = [], checks = [];
const check = (ok, message) => { checks.push({ ok: !!ok, message }); if (!ok) failures.push(message); };
const jsonFiles = [];
const manifestCatalogNames = {};
async function walk(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) await walk(path);
    else if (item.name.endsWith('.json')) jsonFiles.push(path);
  }
}
const manifest = JSON.parse(await readFile(resolve(root, 'src/content/mission-pack/manifest.json'), 'utf8'));
for (const name of Object.keys(manifest.catalogs || {})) manifestCatalogNames[name] = true;
await walk(resolve(root, 'src/content/mission-pack/data'));
for (const file of jsonFiles) {
  try {
    const value = JSON.parse(await readFile(file, 'utf8'));
    const rows = Array.isArray(value) ? value : Object.values(value).find(Array.isArray) || [];
    if (Object.hasOwn(manifestCatalogNames, file.split('/').at(-1))) check(rows.length > 0, `Empty catalog: ${file.replace(root + '/', '')}`);
  } catch (error) { check(false, `Invalid JSON ${file}: ${error.message}`); }
}
for (const name of Object.keys(manifest.catalogs || {})) {
  const file = resolve(root, 'src/content/mission-pack/data', name);
  try { await readFile(file, 'utf8'); check(true, `Manifest catalog present: ${name}`); }
  catch { check(false, `Manifest catalog missing: ${name}`); }
}
const imports = [
  ['src/content/catalogs/businesses.js', 'BUSINESS_LISTINGS'],
  ['src/content/catalogs/mission-pack.js', 'MISSION_TEMPLATES'],
  ['src/content/catalogs/mission-pack.js', 'LOCATIONS'],
  ['src/content/catalogs/mission-pack.js', 'TASKS'],
  ['src/content/catalogs/mission-pack.js', 'SUPPLIES'],
  ['src/content/catalogs/balance.js', 'ECONOMY_BALANCE']
];
for (const [relative, symbol] of imports) {
  try {
    const mod = await import(pathToFileURL(resolve(root, relative)));
    const value = mod[symbol];
    check(value && (Array.isArray(value) ? value.length > 0 : typeof value === 'object'), `Runtime catalog export: ${symbol}`);
    if (symbol === 'BUSINESS_LISTINGS' && Array.isArray(value)) {
      const ids = value.map(x => x.id);
      check(ids.every(Boolean) && new Set(ids).size === ids.length, 'Business catalog IDs are present and unique');
      check(value.every(x => Number.isFinite(x.price) && x.price >= 0 && Number.isFinite(x.incomePerHour) && Number.isFinite(x.costPerHour)), 'Business economy values are finite and non-negative');
    }
  } catch (error) { check(false, `Unable to import ${symbol}: ${error.message}`); }
}
check(UPLOADED_GAMEPLAY_ASSETS.length===619&&ASSET_REGISTRY_SUMMARY.total===619,'All 619 manually uploaded gameplay and machinery assets are registered');
for(const [folder,count] of Object.entries(ASSET_REGISTRY_SUMMARY.byFolder)){
 const directory=resolve(root,'assets',folder),files=readdirSync(directory).filter(file=>/\.png$/i.test(file));
 check(files.length===count,folder+' source directory count matches registry');
 for(const file of files)check(UPLOADED_GAMEPLAY_ASSETS.some(asset=>asset.path==='/assets/'+folder+'/'+file),folder+' PNG is registered: '+file);
}
const uploadedIds=UPLOADED_GAMEPLAY_ASSETS.map(asset=>asset.id);
check(new Set(uploadedIds).size===uploadedIds.length,'Uploaded gameplay asset IDs are unique');
for(const asset of UPLOADED_GAMEPLAY_ASSETS)check(asset.path.startsWith('/assets/')&&existsSync(resolve(root,asset.path.slice(1))),`Uploaded asset exists: ${asset.path}`);
check(ROAD_VEHICLE_ASSETS.length===170&&ROAD_VEHICLE_CATALOG.length===169&&ROAD_VEHICLE_ASSETS.filter(asset=>!/trailer|flatbed|steelDropDeck/i.test(asset.file)).every(asset=>ROAD_VEHICLE_CATALOG.some(x=>x.id===asset.id&&x.image===asset.path&&VEHICLES.some(v=>v.id===x.id&&v.image===x.image)))&&ROAD_VEHICLE_ASSETS.filter(asset=>/trailer|flatbed|steelDropDeck/i.test(asset.file)).every(asset=>TRAILER_CATALOG.some(x=>x.assetId===asset.id)),'169 road vehicles map to purchasable vehicle definitions and the road-vehicle trailer maps to the dedicated trailer catalog');
check(WORLD_ASSET_CATALOG.some(x=>x.file==='store_steelDropDeck.png'&&x.worldType==='industrial-transport-prop'),'The drop-deck trailer remains an industrial world-placement asset');
const sawmill=BUSINESS_LISTINGS.find(x=>x.id==='newell-sawmill');
check(sawmill?.image==='/assets/commercial-property-business-locations/store_carpentry.png','Newell Lumber Mill uses the supplied commercial carpentry storefront artwork');
check(WORLD_ASSET_CATALOG.some(x=>x.file==='store_sawmill.png'&&x.worldType==='forestry-log-stack'),'The supplied store_sawmill.png is routed as log-stack artwork, not a building');
check(ITEMS.find(x=>x.id==='wood-logs')?.image==='/assets/forestry-lumber/store_sawmill.png','The wood-logs item uses the supplied stack-of-logs image');
check(HOUSING_ASSET_LISTINGS.length===97&&HOUSING_ASSET_LISTINGS.every(x=>HOUSING_CATALOG.some(h=>h.id===x.id&&h.assetId===x.assetId&&typeof h.image==='string'&&h.image.startsWith('/assets/')&&existsSync(resolve(root,h.image.slice(1))))),'All residential assets retain their catalog identity and resolve to purchasable housing with valid building artwork');
check(COMMERCIAL_PROP_ASSETS.length>13&&COMMERCIAL_PROP_ASSETS.every(x=>WORLD_ASSET_CATALOG.some(world=>world.id===x.id&&world.placement==='owned-business')&&existsSync(resolve(root,x.path.slice(1)))),'All non-premise commercial signage and fixture assets have owned-business placement mappings');
check(BUSINESS_ASSET_LISTINGS.every(x=>BUSINESS_LISTINGS.some(b=>b.id===x.id&&b.image===x.image))&&INDUSTRIAL_BUSINESS_LISTINGS.every(x=>BUSINESS_LISTINGS.some(b=>b.id===x.id&&b.image===x.image)),'Commercial and industrial property assets are connected to business listings');
check([...UPLOADED_INVENTORY_ITEMS,...CONSTRUCTION_MATERIAL_ITEMS].every(x=>ITEMS.some(i=>i.id===x.id&&i.image===x.image)),'Uploaded tools and construction supplies are connected to inventory items');
check(WORLD_ASSET_CATALOG.length>=140&&WORLD_ASSET_CATALOG.every(x=>existsSync(resolve(root,x.path.slice(1)))),'City, forestry, industrial and workshop assets resolve to existing world assets');

const summary = { files: jsonFiles.length, checks: checks.length, passed: checks.filter(x => x.ok).length, failed: failures.length, warnings };
console.log(JSON.stringify(summary, null, 2));
if (failures.length) { for (const failure of failures) console.error('FAIL:', failure); process.exitCode = 1; }
