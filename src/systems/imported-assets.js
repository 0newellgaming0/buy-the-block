/** Stable query API for the manually imported asset registry. Preserves original IDs and artwork paths. */
import {WORLD_ASSET_CATALOG,CITY_PROP_ASSETS,COMMERCIAL_PROP_ASSETS,FORESTRY_ASSETS,INDUSTRIAL_ASSETS,TOOL_FURNITURE_ASSETS,CONSTRUCTION_MATERIAL_ITEMS} from '../content/catalogs/uploaded-assets.js';
const byId=new Map(WORLD_ASSET_CATALOG.map(x=>[x.id,x])),byFolder=new Map();for(const asset of WORLD_ASSET_CATALOG){const rows=byFolder.get(asset.folder)||[];rows.push(asset);byFolder.set(asset.folder,rows);}
export {WORLD_ASSET_CATALOG,CITY_PROP_ASSETS,COMMERCIAL_PROP_ASSETS,FORESTRY_ASSETS,INDUSTRIAL_ASSETS,TOOL_FURNITURE_ASSETS,CONSTRUCTION_MATERIAL_ITEMS};
export const IMPORTED_ASSET_COUNT=WORLD_ASSET_CATALOG.length;
export function getImportedAsset(id){return byId.get(String(id))||null;}
export function listImportedAssets(folder=null){return folder==null||folder===''?WORLD_ASSET_CATALOG.slice():(byFolder.get(String(folder))||[]).slice();}
export function getImportedAssetFolders(){return [...byFolder.keys()].sort();}
export function resolveImportedAssetPath(id){const asset=getImportedAsset(id);if(!asset||typeof asset.path!=='string')return null;let p=asset.path.split(String.fromCharCode(92)).join('/');while(p.startsWith('/'))p=p.slice(1);if(p.split('/').includes('..')||!p.startsWith('assets/'))return null;return p;}
export function validateImportedAssetRegistry(){const errors=[],seen=new Set();for(const asset of WORLD_ASSET_CATALOG){if(!asset.id||seen.has(asset.id))errors.push('Duplicate or missing asset ID: '+(asset.id||'(empty)'));seen.add(asset.id);if(!resolveImportedAssetPath(asset.id))errors.push('Unsafe or missing asset path for '+asset.id);}return {valid:errors.length===0,count:WORLD_ASSET_CATALOG.length,errors};}
