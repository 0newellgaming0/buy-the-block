import { readFile, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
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
await walk(resolve(root, 'src/content/mission-pack/data'));
let parsed = new Map();
for (const file of jsonFiles) {
  try {
    const value = JSON.parse(await readFile(file, 'utf8'));
    parsed.set(file, value);
    const rows = Array.isArray(value) ? value : Object.values(value).find(Array.isArray) || [];
    const ids = rows.map(x => x?.id).filter(Boolean);
    check(new Set(ids).size === ids.length, `Duplicate IDs in ${file.replace(root + '/', '')}`);
    if (Object.hasOwn(manifestCatalogNames, file.split('/').at(-1))) check(rows.length > 0, `Empty catalog: ${file.replace(root + '/', '')}`);
  } catch (error) { check(false, `Invalid JSON ${file}: ${error.message}`); }
}
const manifest = JSON.parse(await readFile(resolve(root, 'src/content/mission-pack/manifest.json'), 'utf8'));
for (const name of Object.keys(manifest.catalogs || {})) manifestCatalogNames[name] = true;
for (const name of Object.keys(manifest.catalogs || {})) {
  const file = resolve(root, 'src/content/mission-pack/data', name);
  try { await readFile(file, 'utf8'); check(true, `Manifest catalog present: ${name}`); }
  catch { check(false, `Manifest catalog missing: ${name}`); }
}
const imports = [
  ['../src/content/catalogs/businesses.js', 'BUSINESS_LISTINGS'],
  ['../src/content/catalogs/mission-pack.js', 'MISSION_TEMPLATES'],
  ['../src/content/catalogs/mission-pack.js', 'LOCATIONS'],
  ['../src/content/catalogs/mission-pack.js', 'TASKS'],
  ['../src/content/catalogs/mission-pack.js', 'SUPPLIES'],
  ['../src/content/catalogs/balance.js', 'ECONOMY_BALANCE']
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
const summary = { files: jsonFiles.length, checks: checks.length, passed: checks.filter(x => x.ok).length, failed: failures.length, warnings };
console.log(JSON.stringify(summary, null, 2));
if (failures.length) { for (const failure of failures) console.error('FAIL:', failure); process.exitCode = 1; }
