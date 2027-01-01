import {execFileSync} from 'node:child_process';
const output=execFileSync('git',['show','--format=','--name-only','HEAD'],{encoding:'utf8'});
const changed=output.split(String.fromCharCode(10)).filter(Boolean);
const domains=new Set();
for(const file of changed){
 if(file.indexOf('inventory')>=0)domains.add('Inventory');
 if(file.indexOf('economy')>=0||file.indexOf('business')>=0)domains.add('Economy and Businesses');
 if(file.indexOf('missions')>=0||file.indexOf('progression')>=0)domains.add('Missions and Progression');
 if(file.indexOf('assets/')===0)domains.add('Asset and Content Integrity');
 if(file.indexOf('persistence')>=0||file.indexOf('save')>=0)domains.add('Save Data and Persistence');
 if(file.indexOf('styles')>=0||file.indexOf('index.html')>=0||file.indexOf('app.js')>=0)domains.add('User Interface and Browser');
 if(file.indexOf('.github/workflows/')===0)domains.add('CI/CD and Deployment');
}
console.log('Changed files: '+changed.length);
console.log('Potential regression domains: '+Array.from(domains).join(', '));
