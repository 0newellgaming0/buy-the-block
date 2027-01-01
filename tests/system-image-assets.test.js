import test from 'node:test';
import assert from 'node:assert/strict';
import {createInitialState,normalizeState} from '../src/core/state.js';
import {getProfileImage,setProfileImage,getSystemImageKeys} from '../src/systems/image-profile.js';
import {iconMarkup,ICON_IDS,ICON_GLYPHS} from '../src/ui/icons.js';
test('system icons render from the restored original WebP atlas',()=>{
 for(const id of ICON_IDS){const markup=iconMarkup(id);assert.match(markup,/(?:system-image-icon--|building-store-art)/);assert.ok(ICON_GLYPHS[id]);}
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
