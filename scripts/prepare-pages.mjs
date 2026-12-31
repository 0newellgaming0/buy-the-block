import { access, cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import packageInfo from '../package.json' with { type: 'json' };
const output = 'dist';
const runtime = ['index.html','404.html','manifest.webmanifest','styles.css','sw.js','assets','src','wiki','docs/releases'];
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
for (const path of runtime) await cp(path,`${output}/${path}`,{recursive:true});
await writeFile(`${output}/.nojekyll`,'');
const serviceWorker = await readFile(`${output}/sw.js`,'utf8');
const cacheMatch = serviceWorker.match(/const CACHE_NAME='([^']+)'/);
if (!cacheMatch || !cacheMatch[1].startsWith(`buy-the-block-${packageInfo.version}-shell-v`)) throw new Error(`Pages service worker version does not match package ${packageInfo.version}.`);
const match = serviceWorker.match(/const PRECACHE_URLS=(\[[\s\S]*?\]);/);
if (!match) throw new Error('Service worker precache manifest is missing or malformed.');
const entries = JSON.parse(match[1]);
if (!entries.length || new Set(entries).size !== entries.length) throw new Error('Service worker precache entries must be non-empty and unique.');
for (const entry of entries) {
  try { await access(`${output}/${entry}`); }
  catch { throw new Error(`Static Pages payload is missing a precached file: ${entry}`); }
}
console.log(`Prepared and verified ${entries.length} precached assets in ${output}/.`);
