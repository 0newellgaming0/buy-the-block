import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createInitialState,normalizeState} from '../src/core/state.js';
import {getProfileImage,setProfileImage,getSystemImageKeys} from '../src/systems/image-profile.js';
import {iconMarkup,ICON_IDS} from '../src/ui/icons.js';

test('system artwork atlas is a valid WebP image',()=>{
 const bytes=readFileSync(new URL('../assets/system/system-icons.webp',import.meta.url));
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
});

test('all system icon identifiers render through the WebP atlas',()=>{
 for(const id of ICON_IDS){
  const markup=iconMarkup(id);
  assert.match(markup,/system-image-icon--[a-z-]+/);
  assert.doesNotMatch(markup,/\p{Extended_Pictographic}/u);
 }
 assert.match(iconMarkup('🏪'),/system-image-icon--corner-store/);
});

test('profile image assignments survive save normalization',()=>{
 const state=createInitialState();
 assert.equal(getProfileImage(state,'city','newell-metro'),'city-skyline');
 setProfileImage(state,'person','contact-42','people-group');
 const restored=normalizeState(JSON.parse(JSON.stringify(state)));
 assert.equal(getProfileImage(restored,'person','contact-42','player-portrait'),'people-group');
 assert.equal(getProfileImage(restored,'person','unknown','player-portrait'),'player-portrait');
 assert.ok(getSystemImageKeys().includes('player-portrait'));
});

test('profile image assignment rejects unknown image assets',()=>{
 const state=createInitialState();
 assert.throws(()=>setProfileImage(state,'person','contact-42','missing-image'),/Unknown system WebP image/);
});
