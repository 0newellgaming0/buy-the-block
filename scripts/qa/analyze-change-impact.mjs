import {execFileSync} from 'node:child_process';
const base=process.env.GITHUB_BASE_REF||'main';
let output='';
try{output=execFileSync('git',['diff','--name-only',`origin/${base}...HEAD'],{encoding:'utf8'});}catch{output=execFileSync('git',['diff','--name-only','HEAD~1..HEAD'],{encoding:'utf8'});}
const changed=output.split(String.fromCharCode(10)).filter(Boolean),domains=[];
for(const file of changed){if(file.includes('src/systems/inventory')||file.includes('projects/modules/inventory'))domains.push('Inventory');if(file.includes('economy')||file.includes('business'))domains.push('Economy and Businesses');if(file.includes('missions')||file.includes('progression'))domains.push('Missions and Progression');if(file.startsWith('assets/'))domains.push('Asset and Content Integrity');if(file.includes('core/persistence')||file.includes('save'))domains.push('Save Data and Persistence');if(file.includes('styles')||file.includes('index.html')||file.includes('app.js'))domains.push('User Interface and Browser');if(file.startsWith('.github/workflows/'))domains.push('CI/CD and Deployment');}
console.log('Changed files: '+changed.length);
console.log('Potential regression domains: '+([...new Set(domains)].join(', ')||'No mapped domains; review changed paths manually.'));
