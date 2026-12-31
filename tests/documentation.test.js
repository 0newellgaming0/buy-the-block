import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,accessSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');
const exists=path=>{assert.doesNotThrow(()=>accessSync(new URL(path,root)),`Missing documented project file: ${path}`);};

test('development workspace README documents source, standalone, deployment and branch policy',()=>{
 const readme=read('DEVELOPMENT_README.md');
 for(const term of ['index.html','assets/','npm run build:pages','npm run build:workspace','docs/GAME_DESIGN_DOCUMENT.md','request-specific','Never merge `developer` into `main`'])assert.ok(readme.includes(term),`Development README is missing: ${term}`);
 for(const path of ['index.html','scripts/package-workspace.mjs','scripts/prepare-pages.mjs','docs/GAME_DESIGN_DOCUMENT.md','docs/development/README.md'])exists(path);
});

test('GDD describes core gameplay systems and links to their implementation notes',()=>{
 const gdd=read('docs/GAME_DESIGN_DOCUMENT.md');
 for(const heading of ['## Product vision','## Design pillars','## Core gameplay loop','## Player progression','## Economy, inventory and crafting','## Forestry and lumber','## Labs and fictional cannabis growhouses','## Crews, gangs and combat','## Vehicles and racing','## Application architecture','## Quality and release requirements'])assert.ok(gdd.includes(heading),`GDD section missing: ${heading}`);
 for(const path of ['src/app.js','src/core/game.js','src/content/catalogs/underground-market.js','src/systems/underground-market.js','src/content/catalogs/forestry.js','src/systems/forestry.js','tests/forestry-growhouse-gang-visuals.test.js','docs/development/forestry-and-lumber.md','docs/development/growhouses-and-cultivars.md'])exists(path);
});

test('growhouse documentation matches the catalogs, images and production regression coverage',()=>{
 const doc=read('docs/development/growhouses-and-cultivars.md');
 const catalog=read('src/content/catalogs/underground-market.js');
 const manifest=read('src/content/catalogs/manifest-expansions.js');
 const system=read('src/systems/underground-market.js');
 for(const id of ['pine-growhouse','river-growhouse','industrial-growhouse','pine-kush','river-haze','midnight-og','citrus-diesel'])assert.ok(catalog.includes(id),`Catalog entry missing: ${id}`);
 for(const id of ['grow-medium','strain-seeds','nutrient-kit'])assert.ok(manifest.includes(id),`Marketplace input missing: ${id}`);
 for(const name of ['growhouse-pine-ridge.webp','growhouse-riverfront.svg','growhouse-industrial.svg','cultivar-pine-kush.webp','cultivar-river-haze.webp','cultivar-midnight-og.webp','cultivar-citrus-diesel.webp','grow-medium.svg','strain-seeds.svg','nutrient-kit.svg','wood-logs.svg','wood-boards.svg']){exists('assets/catalog/'+name);assert.ok(doc.includes(name),`Feature documentation omits artwork: ${name}`);}
 for(const name of ['cultivar-strain.svg','growhouse.svg'])exists('assets/catalog/'+name);
 for(const id of ['pine-growhouse','river-growhouse','industrial-growhouse'])assert.match(catalog,new RegExp("id:'"+id+"'[^}]*image:"),`Facility ${id} must use its existing artwork`);
 for(const id of ['grow-medium','strain-seeds','nutrient-kit','wood-logs','wood-boards'])assert.match(manifest,new RegExp('id:"'+id+'"[^}]*image:'),`Item ${id} must use its existing artwork`);
 assert.doesNotMatch(catalog,/iconEmoji:/,'Image-backed growhouse facilities must not use emoji placeholders');
 assert.doesNotMatch(manifest,/iconEmoji:/,'Image-backed production and forestry materials must not use emoji placeholders');
 const worker=read('sw.js');for(const name of ['cultivar-pine-kush.webp','cultivar-river-haze.webp','cultivar-midnight-og.webp','cultivar-citrus-diesel.webp','growhouse-pine-ridge.webp','growhouse-riverfront.svg','growhouse-industrial.svg','grow-medium.svg','strain-seeds.svg','nutrient-kit.svg','wood-logs.svg','wood-boards.svg'])assert.ok(worker.includes('assets/catalog/'+name),`Offline precache omits ${name}`);
 assert.doesNotMatch(worker,/assets\/icons\/ui-icons\.svg/);
 assert.match(system,/requires a /);assert.match(system,/lab\.facility/);
 exists('tests/forestry-growhouse-gang-visuals.test.js');
});

test('developer workflow documentation enforces isolated implementation and non-mergeable developer branch',()=>{
 const doc=read('docs/development/branch-and-delivery-workflow.md');
 for(const term of ['request-specific','developer','npm test','npm run build:workspace','standalone','never merged into `main`'])assert.ok(doc.toLowerCase().includes(term.toLowerCase()),`Workflow documentation is missing: ${term}`);
});

test('developer CI validates the complete workspace and packaged standalone deliverables',()=>{
 const workflow=read('.github/workflows/gameplay-ci.yml');
 assert.ok(workflow.includes('branches: [main, "automation/**", developer]'));
 assert.ok(workflow.includes('npm run build:workspace'));
 assert.ok(workflow.includes('BTB_WORKSPACE_OUTPUT: artifacts/workspace'));
 assert.ok(workflow.includes('name: buy-the-block-complete-development-workspace'));
 assert.ok(workflow.includes('retention-days: 30'));
 assert.ok(workflow.includes('BTB_BROWSER_ROOT: artifacts/workspace/standalone'));
 assert.ok(workflow.includes('npm run test:browser'));
});
