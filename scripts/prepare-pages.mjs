import { cp, mkdir, rm } from 'node:fs/promises';
const output = 'dist';
const runtime = ['index.html','404.html','manifest.webmanifest','styles.css','sw.js','assets','src','wiki'];
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
for (const path of runtime) await cp(path,`${output}/${path}`,{recursive:true});
console.log(`Prepared static Pages payload in ${output}/ (${runtime.join(', ')}).`);
