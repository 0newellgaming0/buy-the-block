import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {DEFAULT_SETTINGS} from '../src/core/settings.js';
const read=path=>readFile(new URL(path,import.meta.url),'utf8');

test('Settings provides a reset-to-default theme action without resetting unrelated game settings',async()=>{
 const app=await read('../src/app.js');
 assert.match(app,/import \{SETTING_DEFINITIONS,DEFAULT_SETTINGS\} from '\.\/core\/settings\.js'/);
 assert.match(app,/data-theme-reset/);
 assert.match(app,/for\(const key of \['fontScale','colorVision','themeColor'\]\)engine\.state\.settings\[key\]=DEFAULT_SETTINGS\[key\]/);
 assert.match(app,/engine\.persist\(\);render\(\);toast\('Theme restored to default settings\.'/);
 assert.equal(DEFAULT_SETTINGS.fontScale,100);
 assert.equal(DEFAULT_SETTINGS.colorVision,'none');
 assert.equal(DEFAULT_SETTINGS.themeColor,'#b5e48c');
 assert.match(app,/document\.documentElement\.style\.setProperty\('--theme-color',themeColor\)/);
});

test('Neighborhood Corner Store is not permanently featured in every Business Portfolio view',async()=>{
 const html=await read('../index.html');
 const app=await read('../src/app.js');
 const start=html.indexOf('id="panel-businesses"'),end=html.indexOf('id="panel-real-estate"',start);
 const panel=html.slice(start,end);
 assert.match(panel,/id="business-directory"/);
 assert.match(panel,/id="business-detail-page"/);
 assert.doesNotMatch(panel,/featured-business-workspace|Neighborhood corner store|data-business-profile="corner-store"|id="buy-store"/);
 assert.match(app,/function renderCornerStoreProfile\(\)/);
 assert.match(app,/if\(\$\('business-detail-page'\)\?\.dataset\.businessProfileId==='corner-store'\)renderCornerStoreProfile\(\)/);
 assert.match(app,/if\(businessProfile\.dataset\.businessProfile==='corner-store'\)/);
 assert.match(app,/host\.dataset\.businessProfileId=def\.id/);
});

test('legacy corner-store controls do not require removed portfolio markup',async()=>{
 const app=await read('../src/app.js');
 assert.match(app,/const legacyStoreButton=\$\('buy-store'\);if\(legacyStoreButton\)/);
 assert.match(app,/const legacyStorePrice=\$\('store-price'\);if\(legacyStorePrice\)/);
 assert.match(app,/if\(ops&&s\.business\)/);
 assert.match(app,/else if\(ops\)\{ops\.classList\.add\('hidden'\)/);
 assert.match(app,/const legacyBusinessUpgrades=\$\('business-upgrades'\);if\(legacyBusinessUpgrades\)/);
});
