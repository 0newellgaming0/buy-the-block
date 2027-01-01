import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const section=(page='')=>{const marker=page?`id="city-missions-${page}"`:'id="city-missions"';const start=html.indexOf(marker);assert.notEqual(start,-1,`missing mission page ${page||'hub'}`);const open=html.lastIndexOf('<section',start),end=html.indexOf('</section>',start);assert.ok(end>start,`unclosed mission page ${page||'hub'}`);return html.slice(open,end+10);};

test('Neighborhood Missions hub contains only stacked links to dedicated pages',()=>{
 const hub=section();
 assert.match(hub,/class="stacked-link-list mission-section-directory"/);
 for(const page of ['active','board','story','mastery','completed','rewards','guide'])assert.match(hub,new RegExp(`data-city-open="missions-${page}"`));
 for(const id of ['active-mission','mission-offers','story-list','mission-mastery','completed-missions','mission-reward-ledger'])assert.ok(!hub.includes(`id="${id}"`),`${id} must not render on the hub`);
 assert.equal((hub.match(/class="stacked-link-card"/g)||[]).length,7);
});

test('mission content is hosted only by its corresponding dedicated destination page',()=>{
 const ownership={active:['active-mission'],board:['mission-offers'],story:['story-list'],mastery:['mission-mastery'],completed:['completed-missions'],rewards:['mission-reward-ledger']};
 for(const [page,ids] of Object.entries(ownership)){const markup=section(page);for(const id of ids)assert.ok(markup.includes(`id="${id}"`),`${id} belongs on missions-${page}`);assert.match(markup,/data-city-back="missions"/);}
});

test('mission instructions are placed on their own page and use the shared collapsed help disclosure',()=>{
 const guide=section('guide');
 assert.match(guide,/class="[^"]*gameplay-help-card/);
 assert.match(guide,/Mission guide · your next steps/);
});
