import test from 'node:test';
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import {createInitialState} from '../src/core/state.js';
import {JOBS} from '../src/content/catalogs/jobs.js';
import {OPPORTUNITIES} from '../src/content/catalogs/opportunities.js';
import {PAGE_SECTION_ICON_MAP} from '../src/ui/icons.js';
import {performOpportunity} from '../src/systems/hustle.js';
import {runUndergroundActivity} from '../src/systems/underground.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';
import {getHired,workShift,accrueEmployment,spendJobPoints} from '../src/systems/employment.js';
import {refreshUndergroundBuyers,acceptUndergroundBuyer,completeUndergroundSale,cancelUndergroundSale} from '../src/systems/underground-market.js';

test('named business careers use supplied building artwork and job-specific perks',async()=>{
 const dairy=JOBS.find(x=>x.id==='dairy_hand'),mill=JOBS.find(x=>x.id==='sawmill_operator');
 assert.equal(dairy?.employer,'Market Row Dairy');
 assert.equal(dairy?.image,'/assets/commercial-property-business-locations/store_milkBar.png');
 assert.equal(mill?.employer,'Newell Lumber Mill');
 assert.equal(mill?.image,'/assets/commercial-property-business-locations/store_carpentry.png');
 for(const job of JOBS){assert.ok(job.image,job.id+' must have business-building artwork');await access(new URL('../'+job.image.replace(/^\//,''),import.meta.url));const employer=BUSINESS_LISTINGS.find(x=>x.id===job.businessId);assert.ok(employer,job.id+' must be attached to a named business listing');assert.equal(employer.image,job.image,job.id+' must use the same supplied building image as its business');assert.equal(job.perks?.length,3,job.id+' must have three job-specific buffs');assert.equal(new Set(job.perks.map(x=>x.id)).size,3,job.id+' perk IDs must be unique');}
});

test('employment accrues passive income and working-stat XP while the player is away',()=>{
 const s=createInitialState();s.player.progression.level=20;s.player.progression.manualLabor=4;s.player.progression.endurance=4;
 getHired(s,'dairy_hand');
 const beforeCash=s.player.cash;
 s.job.passiveStatXpPerHour={intelligence:100,manualLabor:50,endurance:25};
 const earned=accrueEmployment(s,s.job.lastAccruedAt+3600000);
 assert.equal(earned,88);
 assert.equal(s.player.cash,beforeCash+88);
 assert.equal(s.player.progression.intelligence,2);
 assert.equal(s.jobProgress.passiveXp.manualLabor,50);
 assert.equal(s.jobProgress.passiveXp.endurance,25);
});

test('shift consumes energy, stat milestones promote the player and job points unlock employer-specific buffs',()=>{
 const s=createInitialState();s.player.progression.level=20;s.player.progression.manualLabor=6;s.player.progression.endurance=5;
 getHired(s,'sawmill_operator');
 const energy=s.player.energy;
 const message=workShift(s);
 assert.ok(s.player.energy<energy,'working a shift must consume energy');
 assert.equal(s.job.rankName,'Senior Associate','manual-labor milestone must trigger promotion');
 assert.match(message,/Promotion: Senior Associate/);
 s.jobProgress.points=5;
 const result=spendJobPoints(s,'mill-yield');
 assert.match(result,/Mill Yield Planning/);
 assert.equal(s.job.activeBuffs[0].effect.passiveIncomeBonus,14);
});

test('Take Opportunity resolves an actual opportunity and advances mastery',()=>{
 const s=createInitialState();s.player.progression.level=20;s.player.stamina=100;s.player.hunger=100;
 assert.ok(OPPORTUNITIES.every(x=>x.iconEmoji),'every opportunity must have a visible icon');
 const before=s.player.cash,stamina=s.player.stamina;
 const result=performOpportunity(s,'underground_delivery',{random:()=>0});
 assert.match(result,/paid/);
 assert.ok(s.player.cash>before);
 assert.ok(s.player.stamina<stamina);
 assert.equal(s.missions.mastery['opportunity:underground_delivery'].completed,1);
});

test('underground progression activities honor reputation gates and resolve successfully',()=>{
 const s=createInitialState();s.player.progression.level=20;s.player.progression.streetRep=30;s.player.stamina=100;s.player.hunger=100;
 const before=s.player.cash,stamina=s.player.stamina;s.inventory.items.push({id:'street-supply',qty:1});
 const result=runUndergroundActivity(s,'favor',{random:()=>0});
 assert.match(result,/paid/);
 assert.ok(s.player.cash>before);
 assert.equal(s.player.stamina,stamina-8);
});

test('underground buyer leads can be accepted and completed as player-initiated sales',()=>{
 const s=createInitialState();s.player.progression.level=20;s.inventory.items=[{id:'street-supply',qty:10}];
 refreshUndergroundBuyers(s,{random:()=>0.1,now:100000});
 assert.equal(s.undergroundMarket.buyerOffers.length,3);
 const offer=s.undergroundMarket.buyerOffers[0];
 const before=s.player.cash;
 acceptUndergroundBuyer(s,offer.id,100001);
 const result=completeUndergroundSale(s,{now:100002});
 assert.match(result,/Sale complete/);
 assert.equal(s.inventory.items.find(x=>x.id==='street-supply').qty,9);
 assert.equal(s.player.cash,before+offer.total);
 assert.equal(s.undergroundMarket.salesCompleted,1);
 assert.equal(s.undergroundMarket.activeSale,null);
});

test('accepted buyer orders can be cancelled without consuming inventory',()=>{
 const s=createInitialState();s.player.progression.level=20;s.inventory.items=[{id:'street-supply',qty:4}];
 refreshUndergroundBuyers(s,{random:()=>0.1,now:200000});
 const offer=s.undergroundMarket.buyerOffers[0];acceptUndergroundBuyer(s,offer.id,200001);
 cancelUndergroundSale(s);
 assert.equal(s.inventory.items[0].qty,4);
 assert.equal(s.undergroundMarket.activeSale,null);
});

test('static and generated back controls use the dedicated page-level row structure',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 assert.doesNotMatch(html,/<button\b[^>]*>\s*←/,'static page back arrows must not sit inline in button text');
 assert.doesNotMatch(app,/<button class="secondary"[^>]*>\s*←/,'generated page back arrows must be separate aligned spans');
 assert.match(html,/class="subpage-back-row"><button class="secondary subpage-back-button"/);
 assert.match(app,/class="subpage-back-row"><button class="secondary subpage-back-button"/);
 assert.ok(app.includes('page-pagination-button'),'market pagination must use its own inline control');
 assert.doesNotMatch(html,/<div class="section-head">[^<]*<button[^>]*(?:back|return)/i);
});

test('mission and opportunity resource indicators retain their emoji labels and dedicated guides',async()=>{
 const app=await readFile(new URL('../src/app.js',import.meta.url),'utf8');
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 for(const emoji of ['💵','⭐','🔥','⏱️'])assert.ok(app.includes(emoji),'mission resource emoji '+emoji+' must remain');
 for(const heading of ['How opportunities work','Mission guide · your next steps','Street network & progression','Buyer leads & sales']){assert.ok(html.includes(heading),heading+' section must be present');assert.ok(PAGE_SECTION_ICON_MAP[heading],heading+' must have a graphical section icon');}
 assert.match(app,/summary>Help & instructions<\/summary>/);
 assert.match(app,/subsystemGuide=panel\.id==='city-underground'/);
 assert.match(app,/<h4>Underground guide<\/h4>/);
 assert.doesNotMatch(html,/<h3>Underground guide<\/h3>/,'Underground guide must not be a standalone page card');
 assert.match(app,/mission-briefing/);
 assert.match(app,/opportunity-icon-emoji/);
});
