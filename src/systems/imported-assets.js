/** Stable query API for the manually imported asset registry.
 * Preserves original asset IDs and artwork paths; it never copies, renames, or replaces artwork.
 */
import { WORLD_ASSET_CATALOG, CITY_PROP_ASSETS, COMMERCIAL_PROP_ASSETS, FORESTRY_ASSETS, INDUSTRIAL_ASSETS, TOOL_FURNITURE_ASSETS, CONSTRUCTION_MATERIAL_ITEMS } from '../content/catalogs/uploaded-assets.js';
const byId = new Map(WORLD_ASSET_CATALOG.map(asset => [asset.id, asset]));
const byFolder = new Map();
for (const asset of WORLD_ASSET_CATALOG) { const rows=byFolder.get(asset.folder)||[]; rows.push(asset); byFolder.set(asset.folder,rows); }
export { WORLD_ASSET_CATALOG, CITY_PROP_ASSETS, COMMERCIAL_PROP_ASSETS, FORESTRY_ASSETS, INDUSTRIAL_ASSETS, TOOL_FURNITURE_ASSETS, CONSTRUCTION_MATERIAL_ITEMS };
export const IMPORTED_ASSET_COUNT = WORLD_ASSET_CATALOG.length;
export function getImportedAsset(assetId) { return byId.get(String(assetId)) || null; }
export function listImportedAssets(folder=null) { return folder==null||folder==='' ? WORLD_ASSET_CATALOG.slice() : (byFolder.get(String(folder))||[]).slice(); }
export function getImportedAssetFolders() { return [...byFolder.keys()].sort(); }
export function resolveImportedAssetPath(assetId) { const asset=getImportedAsset(assetId); if(!asset||typeof asset.path!=='string')return null; const p=asset.path.replaceAll('\\\\','/'); if(p.startsWith('/')||p.split('/').includes('..')||!p.startsWith('assets/'))return null; return p; }
export function validateImportedAssetRegistry() { const errors=[],seen=new Set(); for(const asset of WORLD_ASSET_CATALOG){if(!asset.id||seen.has(asset.id))errors.push(`Duplicate or missing asset ID: ${asset.id||'(empty)'}`);seen.add(asset.id);if(!resolveImportedAssetPath(asset.id))errors.push(`Unsafe or missing asset path for ${asset.id}`);}return {valid:errors.length===0,count:WORLD_ASSET_CATALOG.length,errors}; }
