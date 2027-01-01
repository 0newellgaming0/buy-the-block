import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  WORLD_ASSET_CATALOG,
  CITY_PROP_ASSETS,
  COMMERCIAL_PROP_ASSETS,
  FORESTRY_ASSETS,
  INDUSTRIAL_ASSETS,
  TOOL_FURNITURE_ASSETS,
  ROAD_VEHICLE_CATALOG,
  ROAD_VEHICLE_ASSETS,
  UPLOADED_INVENTORY_ITEMS,
  CONSTRUCTION_MATERIAL_ITEMS
} from '../../src/content/catalogs/uploaded-assets.js';
import { ITEMS, VEHICLES, PROGRESSION_VEHICLE_ART } from '../../src/content/catalogs/rpg.js';
import { createInitialState } from '../../src/core/state.js';
import { buyItem } from '../../src/systems/inventory.js';
import { buyVehicle } from '../../src/systems/vehicles.js';
import { validateImportedAssetRegistry, getImportedAssetFolders, resolveImportedAssetPath } from '../../src/systems/imported-assets.js';

const localAssetExists = imagePath => {
  const relative = String(imagePath || '').replace(/^\\/+/, '');
  return !!relative && fs.existsSync(path.resolve(relative));
};

test('canonical uploaded asset registry has unique IDs, safe paths and existing original artwork', () => {
  const result = validateImportedAssetRegistry();
  assert.equal(result.valid, true, result.errors.join(' | '));
  assert.equal(new Set(WORLD_ASSET_CATALOG.map(x => x.id)).size, WORLD_ASSET_CATALOG.length);
  for (const asset of WORLD_ASSET_CATALOG) {
    const relative = resolveImportedAssetPath(asset.id);
    assert.ok(relative, asset.id);
    assert.ok(fs.existsSync(path.resolve(relative)), relative);
  }
});

test('all imported gameplay asset groups are represented', () => {
  for (const group of [CITY_PROP_ASSETS, COMMERCIAL_PROP_ASSETS, FORESTRY_ASSETS, INDUSTRIAL_ASSETS, TOOL_FURNITURE_ASSETS, ROAD_VEHICLE_CATALOG, UPLOADED_INVENTORY_ITEMS, CONSTRUCTION_MATERIAL_ITEMS]) {
    assert.ok(group.length > 0);
    for (const asset of group) assert.ok(localAssetExists(asset.image || asset.path), asset.name || asset.id);
  }
  assert.ok(getImportedAssetFolders().length >= 5);
});

test('uploaded vehicle identity and image match the inspected source artwork', () => {
  const suzuki = ROAD_VEHICLE_CATALOG.find(x => x.name === 'Suzuki compact sedan');
  const suzukiClean = ROAD_VEHICLE_CATALOG.find(x => x.name === 'Suzuki compact sedan — clean trim');
  const rx125 = ROAD_VEHICLE_CATALOG.find(x => x.name === 'RX125 dual-sport motorcycle');
  assert.ok(suzuki && /store_suzuki\\.png$/i.test(suzuki.image));
  assert.equal(suzuki.category, 'Passenger vehicle');
  assert.ok(suzukiClean && /store_suzukiClean\\.png$/i.test(suzukiClean.image));
  assert.equal(suzukiClean.category, 'Passenger vehicle');
  assert.ok(rx125 && /store_rx125\\.png$/i.test(rx125.image));
  assert.equal(rx125.category, 'Dual-sport motorcycle');
  assert.match(rx125.description, /mixed paved and unpaved riding/i);
  const expectedVehicleClasses = [
    ['store_1500Chevy.png', 'Truck'],
    ['store_17CC.png', 'Truck'],
    ['store_21Ford.png', 'Truck'],
    ['store_86Ford.png', 'Truck'],
    ['store_fordLightning01.png', 'Truck'],
    ['store_series200.png', 'Truck'],
    ['store_series2001.png', 'Truck'],
    ['store_series50003.png', 'Truck'],
    ['store_tacoma.png', 'Truck'],
    ['store_pacific.png', 'Truck'],
    ['store_k51978.png', 'Utility vehicle']
  ];
  for (const [file, category] of expectedVehicleClasses) {
    const source = ROAD_VEHICLE_ASSETS.find(x => x.file === file);
    assert.ok(source, file);
    const catalog = ROAD_VEHICLE_CATALOG.find(x => x.assetId === source.id);
    assert.ok(catalog, file);
    assert.equal(catalog.category, category, file);
  }
  const trailer = ROAD_VEHICLE_CATALOG.find(x => x.name === 'Lowboy drop-deck equipment trailer');
  assert.ok(trailer && trailer.image.endsWith('/store_steelDropDeck.png'));
  assert.equal(trailer.category, 'Commercial trailer');
});

test('progression vehicle display names and categories follow their actual canonical artwork', () => {
  const progressionVehicles = VEHICLES.filter(x => x.id.startsWith('vehicle-progression-'));
  assert.equal(progressionVehicles.length, 49);
  for (const vehicle of progressionVehicles) {
    const artFile = path.basename(vehicle.image);
    const art = PROGRESSION_VEHICLE_ART[artFile];
    assert.ok(art, `Missing verified vehicle-art profile for ${artFile}`);
    assert.equal(vehicle.name, art.name, vehicle.id);
    assert.equal(vehicle.category, art.category, vehicle.id);
    assert.ok(localAssetExists(vehicle.image), vehicle.image);
  }
});

test('uploaded inventory labels match the inspected image subjects', () => {
  const expected = [
    ['Stationary tire air station', 'store_airPump01.png'],
    ['Hydraulic floor jack', 'store_carJack.png'],
    ['Plastic utility chair', 'store_chair04.png'],
    ['Electrical utility cabinet', 'store_batteryBoxOld.png'],
    ['Boxed automotive parts pallet', 'store_boltsPallet.png']
  ];
  for (const [name, file] of expected) {
    const item = UPLOADED_INVENTORY_ITEMS.find(x => x.name === name);
    assert.ok(item, name);
    assert.ok(item.image.endsWith(file), item.image);
    assert.ok(localAssetExists(item.image), item.image);
  }
  const materials = [
    ['Concrete masonry block pallet', 'store_brickStack01.png'],
    ['Concrete culvert ring', 'store_constructionMaterial04.png'],
    ['Construction pipe bundle', 'store_constructionMaterial05.png'],
    ['Concrete drainage pipe', 'store_constructionMaterial06.png'],
    ['Caged equipment pallet', 'store_scrapPallet.png']
  ];
  for (const [name, file] of materials) {
    const item = CONSTRUCTION_MATERIAL_ITEMS.find(x => x.name === name);
    assert.ok(item, name);
    assert.ok(item.image.endsWith(file), item.image);
    assert.ok(localAssetExists(item.image), item.image);
  }
  assert.equal(CONSTRUCTION_MATERIAL_ITEMS.some(x => x.image.endsWith('store_steelDropDeck.png')), false);
});

test('uploaded catalog entries are connected to playable purchase systems', () => {
  for (const vehicle of ROAD_VEHICLE_CATALOG) {
    assert.ok(VEHICLES.some(x => x.id === vehicle.id), `Vehicle missing from playable catalog: ${vehicle.name}`);
  }
  for (const item of [...UPLOADED_INVENTORY_ITEMS, ...CONSTRUCTION_MATERIAL_ITEMS]) {
    assert.ok(ITEMS.some(x => x.id === item.id), `Item missing from playable catalog: ${item.name}`);
  }

  const state = createInitialState();
  state.player.cash = 10000000;
  state.player.bank = 10000000;
  state.player.progression.level = 100;
  const vehicle = ROAD_VEHICLE_CATALOG.find(x => x.name === 'RX125 dual-sport motorcycle');
  assert.ok(vehicle);
  buyVehicle(state, vehicle.id);
  assert.ok(state.vehicles.owned.some(x => x.id === vehicle.id));

  const item = UPLOADED_INVENTORY_ITEMS.find(x => x.name === 'Hydraulic floor jack');
  assert.ok(item);
  buyItem(state, item.id);
  assert.ok(state.inventory.items.some(x => x.id === item.id && x.qty === 1));
});
