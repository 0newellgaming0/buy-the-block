import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState,normalizeState} from '../src/core/state.js';
import {getProfileImage,setProfileImage,getSystemImageKeys} from '../src/systems/image-profile.js';
import {iconMarkup,ICON_IDS,ICON_GLYPHS} from '../src/ui/icons.js';
test('system icons render as crisp emoji glyphs rather than a blurry sprite atlas',()=>{
 for(const id of ICON_IDS){const markup=iconMarkup(id);assert.match(markup,/emoji-icon/);assert.ok(ICON_GLYPHS[id]);assert.doesNotMatch(markup,/system-image-icon/);}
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
test('profile image assignment rejects unknown image keys',()=>{
 const state=createInitialState();
 assert.throws(()=>setProfileImage(state,'person','contact-42','missing-image'),/Unknown system/);
});
