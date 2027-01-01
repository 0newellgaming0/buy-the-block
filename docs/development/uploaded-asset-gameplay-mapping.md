# Uploaded Asset Gameplay Mapping — 1.2.43

## Source of truth

The seven manually uploaded folders on `main` contain 437 files. The canonical source registry is `src/content/catalogs/uploaded-assets.js`. It records each exact path, filename, source folder, gameplay system and category. Do not rename or replace source assets as part of gameplay mapping.

| Uploaded directory | Files | Gameplay connection |
|---|---:|---|
| `assets/road-vehicles/` | 98 | Purchasable vehicle definitions, ownership, active vehicle, customization and racing |
| `assets/property-housing/` | 97 | Residential listings, purchase, move-in, maintenance, improvements and rental management |
| `assets/commercial-property-business-locations/` | 86 | Commercial business listings, acquisition, operating income and business upgrades |
| `assets/industrial-construction/` | 63 | Construction supply items, industrial facilities, equipment installation and business efficiency |
| `assets/city-neighborhood-props/` | 49 | Neighborhood placement, community condition and recreation interactions |
| `assets/forestry-lumber/` | 30 | Forestry site assets, visible scene props and lumber-workflow presentation |
| `assets/tools-furniture-auto-parts/` | 14 | Inventory equipment, material/supply listings, crafting recipes and owned-property fixtures |
| **Total** | **437** | |

## Catalog integration

- `ROAD_VEHICLE_CATALOG` is appended to the existing vehicle catalog. Each entry carries the source image, class, purchase price, level requirement, speed, attack, defense and carrying capacity.
- `HOUSING_ASSET_LISTINGS` is appended to `HOUSING_CATALOG`. Existing homes receive artwork only where a filename match is unambiguous.
- `BUSINESS_ASSET_LISTINGS` and `INDUSTRIAL_BUSINESS_LISTINGS` are appended to `BUSINESS_LISTINGS`. Existing business definitions retain their original identity and economy values; artwork is attached only where a matching building asset exists.
- `UPLOADED_INVENTORY_ITEMS` and `CONSTRUCTION_MATERIAL_ITEMS` are appended to `MANIFEST_ITEMS`. Five new equipment outputs have crafting recipes using existing material IDs. Construction supplies are marketplace products and only appear in the material inventory once owned.
- `WORLD_ASSET_CATALOG` exposes city, forestry, industrial and workshop props. The world-asset system persists placement, removal and supported interactions.
- Forestry site assets are drawn into the selected timber-stand scene. Each scene is composed from the uploaded forestry trees, stumps, timber stacks, sheds and installed equipment; unrelated vehicle-preview backgrounds are not reused.

## Gameplay systems

- Vehicle purchase and ownership use the existing `vehicles.js` system; vehicle IDs remain stable and unique.
- Home acquisition uses `property.js`, including player-level requirements and persistent image/asset references.
- Commercial and industrial ownership use `businesses.js`; industrial equipment installation is gated on owning an industrial facility.
- Installed commercial fixtures are tracked per owned business. Uploaded signage adds 1 operating-efficiency point; bank/ATM fixtures add 2; arcade equipment adds 3; fuel, food-storage, barber-service and garage-workspace fixtures add 2. Removing a fixture reverses its recorded benefit. Other uploaded site props remain installable visual fixtures without an invented business bonus.
- Inventory and crafting use `inventory.js`. Crafting outputs are opt-in through `CRAFTABLE_OUTPUT_IDS`; marketplace-only material products are not silently made craftable.
- Neighborhood prop placement uses `world-assets.js`. Sports and recreation props consume energy and grant Gym XP when used.
- Forestry props are assigned to the selected forestry area and rendered by `forestry-preview.js`. Installed forestry storage props (barrels, crates, wood deposits, containers and firewood sheds) add 20 unique-item inventory slots per installed asset while that timber stand is selected.
- All 14 tools, furniture and auto-parts assets are available as owned-property fixtures, including assets that also have marketplace inventory definitions. The uploaded air pump services the active owned vehicle by restoring up to 50 fuel for $15; the uploaded floor jack restores up to 35 vehicle-condition points for $35. These are actions on the actual installed assets, not placeholder icons.

## Regression protection

- `tests/uploaded-assets-integration.test.js` checks all 437 paths, unique IDs, catalog membership, purchase/ownership flows, crafting recipe membership and world placement/interactions.
- `tests/forestry-growhouse-gang-visuals.test.js` checks the five replaceable WebP environment slots, source-file existence, removal of the old scene-adjustment UI and forestry prop rendering.
- `scripts/validate-content.mjs` validates the registry and all cross-catalog image mappings before the gameplay test suite runs.

## Mapping policy

Filenames are used to identify clear asset roles, but they are not treated as proof of visual details that cannot be established from the repository. Existing artwork is preserved. Ambiguous existing businesses are left without an image rather than assigned an unrelated asset. Future dedicated forest artwork can replace the five fallback paths without changing the renderer or forestry placement model.
