# Uploaded Asset Gameplay Mapping — 1.2.62

## Source of truth

The seven manually uploaded folders on `main` contain 483 files. The canonical source registry is `src/content/catalogs/uploaded-assets.js`. It records each exact path, filename, source folder, gameplay system and category. Do not rename or replace source assets as part of gameplay mapping.

| Uploaded directory | Files | Gameplay connection |
|---|---:|---|
| `assets/road-vehicles/` | 98 | Purchasable vehicle definitions, ownership, active vehicle, customization and racing |
| `assets/property-housing/` | 97 | Residential listings, purchase, move-in, maintenance, improvements and rental management |
| `assets/commercial-property-business-locations/` | 86 | Commercial business listings, acquisition, operating income and business upgrades |
| `assets/industrial-construction/` | 63 | Construction supply items, industrial facilities, equipment installation and business efficiency |
| `assets/city-neighborhood-props/` | 49 | Neighborhood placement, community condition and recreation interactions |
| `assets/forestry-lumber/` | 30 | Forestry site assets, visible scene props, lumber workflow and the dedicated machinery marketplace |
| `assets/tools-furniture-auto-parts/` | 60 | Inventory equipment, material/supply listings, crafting recipes and owned-property fixtures |
| **Total** | **483** | |

## Catalog integration

- `MACHINERY_ASSETS` classifies the uploaded Forestry and industrial machinery artwork for the dedicated Items Market → Machinery & Work Equipment page. The Forestry page links to that directory instead of duplicating the machine purchase list.
- Commercial sawmill building variants are not purchasable Forestry work machines; the Newell Lumber Mill remains a business listing. Log-stack, firewood, board-stack, storage and machinery artwork keep distinct roles.


- `ROAD_VEHICLE_CATALOG` is appended to the existing vehicle catalog. Each entry carries the source image, class, purchase price, level requirement, speed, attack, defense and carrying capacity.
- `HOUSING_ASSET_LISTINGS` is appended to `HOUSING_CATALOG`. Existing homes receive artwork only where a filename match is unambiguous.
- `BUSINESS_ASSET_LISTINGS` and `INDUSTRIAL_BUSINESS_LISTINGS` are appended to `BUSINESS_LISTINGS`. Existing business definitions retain their original identity and economy values; artwork is attached only where a matching building asset exists.
- `UPLOADED_INVENTORY_ITEMS` and `CONSTRUCTION_MATERIAL_ITEMS` are appended to `MANIFEST_ITEMS`. Five new equipment outputs have crafting recipes using existing material IDs. Construction supplies are marketplace products and only appear in the material inventory once owned.
- `WORLD_ASSET_CATALOG` exposes city, forestry, industrial and workshop props. The world-asset system persists placement, removal and supported interactions.
- Forestry site assets are drawn into the selected timber-stand scene. Each scene is composed from the uploaded forestry trees, stumps, timber stacks, sheds and installed equipment; unrelated vehicle-preview backgrounds are not reused.

## Gameplay systems

- Vehicle purchase and ownership use the existing `vehicles.js` system; vehicle IDs remain stable and unique. Vehicle tire pressure depletes over elapsed time and during races, and low pressure reduces race readiness and performance.
- Home acquisition uses `property.js`, including player-level requirements and persistent image/asset references. Uploaded small and large garages, huts, sheds, containers and warehouses are additional assets on owned homes; they provide explicit storage capacity. A floor jack can only be installed after a garage and is required for home vehicle repairs and race-part installation.
- Commercial and industrial ownership use `businesses.js`; complete business premises are purchasable listings. Gas stations are purchasable Fuel & convenience businesses and register tire-air service across every neighborhood. Forge shops are mechanical vehicle-repair businesses; car-repair premises are tire and wheel service businesses.
- Bakery and milk-bar businesses are production points. Their recipes consume real inventory inputs, run on elapsed-time batches and produce catalog goods that can be collected into inventory. Production outputs and ingredient IDs are defined in `systems/production.js`.
- Commercial fixtures are tracked per owned business. Signage, ATMs, arcade equipment and service fixtures have explicit operational roles; fixture benefits are reversed when removed. Air pumps are gas-station equipment and restore tire pressure, never fuel.
- Industrial machinery is owned work equipment, not a decorative installable item. Excavators, crushers, cranes, mixers, pumps and utilities are purchased for an owned facility and used by its work systems. Quarry material orders require an owned quarry, extraction machinery, installed storage capacity and an owned dump truck for delivery. Logistics mission contracts also require the dump truck before acceptance. Containers, warehouses, racks and stockpiles are storage fixtures with explicit capacity.
- Inventory and crafting use `inventory.js`. Portable barrels and other storage items have explicit capacity; installed home, forestry and facility storage contributes capacity to its corresponding storage system. A home carpentry table reduces recipe material requirements.
- Neighborhood quality-of-life props have direct effects: benches restore energy and stamina, bus stops grant a temporary fare discount, waste fixtures improve community condition, and watch posts improve neighborhood security. Sports equipment retains its workout and Gym XP behavior.
- Forestry sawmills, table saws, circular saws, hand saws and loaders are purchased as owned work machinery. Lumber processing requires appropriate machinery; only storage, sheds and scene props are installed at a timber stand. Original uploaded PNG artwork is retained for the supplied catalog/world assets; Vehicle Studio environment imagery continues to use its dedicated WebP backgrounds.
- The player-profile directory and shared system/page icons render from the original 4×4 `assets/system/system-icons.webp` atlas. Catalog image errors fall back to a category-appropriate atlas tile rather than a blank text placeholder.
- Mission offers carry explicit material/supply requirements. Acceptance checks the player's inventory and mission completion consumes the required supplies.


## Version 1.2.53 implementation notes

- Registered all 60 tracked files in `assets/tools-furniture-auto-parts/`; total registered source assets: 483.
- Corrected the stale toolbox request: the supplied `store_toolBox.png` exists and is registered.
- Corrected Newell Timber & Sawmill to use `store_sawmillUS.png`. The separate `store_sawmill.png` depicts a stack of logs and is classified as log-stack artwork.
- Added in-game Library seed documents for the complete asset registry and Wiki publishing process.

## Version 1.2.47 implementation notes

The following additions are implemented on the `feature/asset-profile-gameplay-1.2.47` development branch and covered by regression tests:

- Dedicated player-profile section headers render their assigned system-atlas WebP artwork inside the image tile; they do not expose the internal icon key as visible text.
- Residential garage, forestry shed, utility hut and warehouse additions are routed through home placement and contribute their configured carrying capacity. Removing a storage addition removes its capacity contribution.
- Commercial garage source assets have one canonical world-catalog entry. Their home-addition behavior is resolved from the source asset identity, avoiding duplicate catalog IDs.
- Street Market trade-good cards and dedicated trade-good profiles expose quantity selectors for both buying and selling. The selected quantity is passed to the corresponding trade action.
- Direct gas-station air-pump interactions first advance elapsed vehicle wear, then restore tire pressure. This keeps the gameplay-system interaction consistent with the UI action path.
- Service-worker precache entries that referenced files absent from the repository were removed. The current tree has no SVG asset files; do not recreate the removed SVG paths or add replacements.

Relevant regression coverage:
- `tests/player-profile-artwork.test.js`
- `tests/market-quantity-controls.test.js`
- `tests/uploaded-assets-integration.test.js`
- Service-worker path integrity checks in the deployment/recovery QA suite.

## Regression protection

- `tests/uploaded-assets-integration.test.js` checks all 483 paths, unique IDs, catalog membership, purchase/ownership flows, crafting recipe membership and world placement/interactions.
- `tests/forestry-growhouse-gang-visuals.test.js` checks the five replaceable WebP environment slots, source-file existence, removal of the old scene-adjustment UI and forestry prop rendering.
- `scripts/validate-content.mjs` validates the registry and all cross-catalog image mappings before the gameplay test suite runs.

## Mapping policy

Filenames are used to identify clear asset roles, but they are not treated as proof of visual details that cannot be established from the repository. Existing artwork is preserved. Ambiguous existing businesses are left without an image rather than assigned an unrelated asset. Future dedicated forest artwork can replace the five fallback paths without changing the renderer or forestry placement model.
