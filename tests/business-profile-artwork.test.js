import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolveAssetPath} from '../src/ui/asset-path.js';
import {BUSINESS_LISTINGS} from '../src/content/catalogs/businesses.js';

test('dedicated profile image URLs resolve beneath a GitHub Pages project path',()=>{
 const base='https://example.github.io/buy-the-block/';
 assert.equal(resolveAssetPath('/assets/commercial-property-business-locations/store_smallGroceryStore.png',base),'https://example.github.io/buy-the-block/assets/commercial-property-business-locations/store_smallGroceryStore.png');
 assert.equal(resolveAssetPath('./assets/forestry-lumber/store_sawmill.png',base),'https://example.github.io/buy-the-block/assets/forestry-lumber/store_sawmill.png');
 assert.equal(resolveAssetPath('',base),'');
});

test('the separate Small Grocery Store business retains its own supplied storefront artwork',()=>{
 const smallBusiness=BUSINESS_LISTINGS.find(row=>row.name==='Small Grocery Store');
 const cornerStore=BUSINESS_LISTINGS.find(row=>row.id==='corner-store');
 assert.ok(smallBusiness,'the uploaded small grocery storefront must have its own business listing');
 assert.ok(cornerStore,'the existing Neighborhood Corner Store remains a separate listing');
 assert.notEqual(smallBusiness.id,cornerStore.id);
 assert.equal(smallBusiness.image,'/assets/commercial-property-business-locations/store_smallGroceryStore.png');
 assert.equal(cornerStore.image,'/assets/commercial-property-business-locations/store_convenStore.png');
 assert.notEqual(smallBusiness.assetId,cornerStore.assetId);
});

test('dedicated business profile heroes and catalog thumbnails share the deployment-aware resolver',()=>{
 const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
 const hero=app.slice(app.indexOf('function assetProfileHero('),app.indexOf('function catalogIcon('));
 const icon=app.slice(app.indexOf('function catalogIcon('),app.indexOf('function syncMarketplaceView('));
 assert.match(hero,/resolveAssetPath\(image,document\.baseURI\)/);
 assert.match(icon,/resolveAssetPath\(image,document\.baseURI\)/);
});

test('business descriptions explain the service and never describe the artwork',()=>{
 for(const business of BUSINESS_LISTINGS){
  assert.ok(business.description&&business.description.trim().length>30,business.name+' needs a meaningful business description');
  assert.doesNotMatch(business.description,/represented by|image|artwork|uploaded asset/i,business.name+' description must describe the business, not its picture');
 }
 const cafe=BUSINESS_LISTINGS.find(row=>row.id==='community-cafe');
 assert.match(cafe.description,/breakfast|lunch|coffee|customer service/i);
});
