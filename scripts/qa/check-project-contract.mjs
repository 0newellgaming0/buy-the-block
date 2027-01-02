import fs from 'node:fs';
const pkg=JSON.parse(fs.readFileSync('package.json','utf8')),errors=[];
for(const name of ['test','validate:content','simulate','verify','test:browser','build:pages','build:pwa','build:workspace'])if(!pkg.scripts?.[name])errors.push('Missing npm script '+name);
const html=fs.readFileSync('index.html','utf8');
if(!html.includes('BUY THE BLOCK '+pkg.version))errors.push('Visible application title does not match package version '+pkg.version);
if(!html.includes('>'+pkg.version+'</a>'))errors.push('Visible application footer does not match package version '+pkg.version);
// The versioned GDD addendum is the release record; avoid requiring a separate notes file.
const gdd=fs.readFileSync('docs/GAME_DESIGN_DOCUMENT.md','utf8');
if(!html.includes('docs/GAME_DESIGN_DOCUMENT.md'))errors.push('Missing version-matched Game Design Document link for '+pkg.version);
if(!gdd.includes('## '+pkg.version+' Addendum'))errors.push('Missing version-matched Game Design Document addendum for '+pkg.version);
if(!pkg.workspaces?.includes('projects/modules/*'))errors.push('Missing npm workspace projects/modules/*');
if(!fs.existsSync('package-lock.json'))errors.push('Missing package-lock.json');
const manifest=JSON.parse(fs.readFileSync('projects/modules/manifest.json','utf8'));
if(manifest.moduleProjects?.length!==44)errors.push('Expected 44 module projects');
for(const p of ['src','tests','scripts','docs','wiki','assets','projects/modules'])if(!fs.existsSync(p))errors.push('Missing '+p);
if(errors.length){console.error(errors.join('\\n'));process.exit(1);}
console.log('Repository contract valid: BUY THE BLOCK '+pkg.version+', 44 npm workspaces.');
