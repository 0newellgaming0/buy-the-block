import test from 'node:test';
import assert from 'node:assert/strict';
import {SEED_DOCUMENTS,SYSTEMS,SystemDocumentLibrary} from '../src/systems/document-library.js';

const required={
 'job-business-careers-1255':['Market Row Dairy','Newell Timber & Sawmill','businessId'],
 'job-passive-progression-1255':['passiveIncomePerHour','Manual Labor','24 hours'],
 'job-career-buffs-1255':['five job points','shift Energy cost','employer'],
 'underground-buyer-sales-1255':['buyer leads','limited-time','inventory','heat'],
 'opportunity-engagement-1255':['stamina','mastery','icon'],
 'mission-engagement-1255':['briefing','objective','emoji']
};

test('in-game Library seeds versioned 1.2.55 employment and gameplay references',()=>{
 const docs=new Map(SEED_DOCUMENTS.map(doc=>[doc.id,doc]));
 for(const [id,terms] of Object.entries(required)){
  const doc=docs.get(id);assert.ok(doc,'missing Library seed '+id);
  for(const term of terms)assert.ok((doc.content+' '+doc.progression+' '+doc.acceptance).toLowerCase().includes(term.toLowerCase()),id+' must document '+term);
 }
 assert.ok(SYSTEMS.find(x=>x.id==='jobs').docs.some(x=>x[0]==='job-passive-progression-1255'));
 assert.ok(SYSTEMS.find(x=>x.id==='work').docs.some(x=>x[0]==='underground-buyer-sales-1255'));
 assert.ok(SYSTEMS.find(x=>x.id==='missions').docs.some(x=>x[0]==='mission-engagement-1255'));
});

test('adding new Library seed docs preserves prior player edits to older seed docs',()=>{
 const saved={version:1,documents:[{id:'job-progression',content:'Player-authored career notes remain intact.'}],customDocuments:[{id:'custom-career-note',systemId:'jobs',title:'My career notes',content:'Keep my own notes.'}]};
 const storage={getItem:()=>JSON.stringify(saved),setItem:()=>{}};
 const library=new SystemDocumentLibrary(storage);
 assert.equal(library.documents.get('job-progression').content,'Player-authored career notes remain intact.');
 assert.equal(library.documents.get('custom-career-note').content,'Keep my own notes.');
 assert.ok(library.documents.has('job-passive-progression-1255'));
 assert.ok(library.documents.has('underground-buyer-sales-1255'));
});
