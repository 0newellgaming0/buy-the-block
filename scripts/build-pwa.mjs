import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import packageInfo from '../package.json' with { type: 'json' };
const roots = ['assets','src','wiki','docs/releases'];
const forceCacheRefresh=process.argv.includes('--force-cache-refresh');
const files = ['404.html','index.html','manifest.webmanifest','styles.css'];
async function walk(directory) {
  for (const entry of await readdir(directory,{withFileTypes:true})) {
    const path=join(directory,entry.name).replaceAll('\\','/');
    if(entry.isDirectory()) await walk(path);
    else if(!entry.name.startsWith('.DS_Store')) files.push(path);
  }
}
for(const root of roots) await walk(root);
const next=[...new Set(files)].sort();
const path='sw.js';
const source=await readFile(path,'utf8');
const oldMatch=source.match(/const PRECACHE_URLS=(\[[\s\S]*?\]);/);
if(!oldMatch) throw new Error('Could not locate the existing service-worker precache manifest.');
const old=JSON.parse(oldMatch[1]);
if(JSON.stringify(old)!==JSON.stringify(next)) {
  const cacheMatch=source.match(/const CACHE_NAME='([^']+)'/);
  const current=cacheMatch?.[1]||'buy-the-block-shell-v0';
  const version=Number(current.match(/shell-v(\d+)$/)?.[1]||0)+1;
  const nextCache='buy-the-block-'+packageInfo.version+'-shell-v'+version;
  const updated=source.replace(/const CACHE_NAME='[^']+';/,"const CACHE_NAME='"+nextCache+"';")
    .replace(/const PRECACHE_URLS=\[[\s\S]*?\];/,'const PRECACHE_URLS='+JSON.stringify(next)+';');
  await writeFile(path,updated);
  console.log('Updated '+path+': '+old.length+' -> '+next.length+' entries; cache '+nextCache+'.');
 } else {
  const cacheMatch=source.match(/const CACHE_NAME='([^']+)'/);
  const version=Number((cacheMatch?.[1]||'').match(/shell-v(\d+)$/)?.[1]||0);
  const targetVersion=forceCacheRefresh?version+1:version;
  const expected='buy-the-block-'+packageInfo.version+'-shell-v'+targetVersion;
  if(cacheMatch?.[1]!==expected) {
    const updated=source.replace(/const CACHE_NAME='[^']+';/,"const CACHE_NAME='"+expected+"';");
    await writeFile(path,updated);
    console.log((forceCacheRefresh?'Forced':'Updated')+' service-worker cache version to '+expected+'.');
  } else console.log('Service-worker precache and cache version are current ('+next.length+' entries).');
}
