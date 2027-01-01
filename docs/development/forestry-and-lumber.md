# Forestry and Lumber · Version 1.2.42

## Player navigation

Forestry is available from the primary navigation (**🌲 Forestry & Lumber**) and **Hit the Block → Forestry & Lumber**. The forestry workspace shows timber stands, progression, stored logs and refined lumber.

## Timber stands and harvesting

| Stand | Player level | Forestry rank | Logs per chop | Stamina per chop |
|---|---:|---:|---:|---:|
| Pine Ridge | 1 | 1 | 1–2 | 1 |
| Hardwood Grove | 5 | 2 | 2–3 | 1 |
| Old Growth Basin | 10 | 3 | 2–4 | 1 |
| Cedar Highlands | 15 | 4 | 3–4 | 1 |

Every successful chop costs exactly **1 stamina**, regardless of stand. The player must still meet the stand's player-level and Forestry-rank requirements. Each log grants 10 Forestry XP; a successful chop also grants 2 player XP. Every fifth chopping session increases manual labor by one.

## Forestry progression and lumber yield

Forestry XP advances at a threshold of current level × 50. Each Forestry level grants one Forestry skill point. Ranks advance with each three-level band, up to rank 10.

One log is processed into both planks and boards. Output scales with Forestry rank:

| Forestry rank | Planks per log | Boards per log | Total pieces |
|---:|---:|---:|---:|
| 1 | 3 | 2 | 5 |
| 2 | 4 | 3 | 7 |
| 3 | 5 | 4 | 9 |
| 4 | 6 | 5 | 11 |
| 5 | 7 | 6 | 13 |
| 6 | 8 | 7 | 15 |
| 7 | 9 | 8 | 17 |
| 8 | 10 | 9 | 19 |
| 9 | 11 | 10 | 21 |
| 10 | 12 | 11 | 23 |

## Automated processing facilities

The previous three manual milling choices have been removed. Players can use either of these persistent production paths:

- **Commercial Lumber Mill:** purchase for $12,000 after reaching player level 8 and Forestry rank 2. It starts at Tier 1 and processes one stored log every 10 minutes. Four paid upgrades improve speed and add one extra plank and board per tier.
- **Home Wood Planer:** install the $4,800 Home wood planer improvement at a residence you own. It processes one stored log every 30 minutes while that residence is the player's current home.

The commercial mill takes priority if both facilities are available. It has five tiers. Tier 1 costs $12,000 and processes one log every 10 minutes; tiers 2–5 cost $24,000, $48,000, $96,000 and $192,000, respectively, and process one log every 9, 8, 7 and 6 minutes. Tier upgrades require player levels 15, 22, 30 and 40 and Forestry ranks 4, 6, 8 and 10. Each tier above Tier 1 adds one additional plank and one additional board per log. Processing consumes stored logs automatically and adds the rank-scaled planks and boards to inventory. Progress is retained between visits and accounts for elapsed time, capped to a 24-hour catch-up window per processing update. If inventory has no room for a new output type, the mill pauses with its progress retained until capacity is available. Processing awards 3 player XP per log.

The mill only processes logs that are in inventory. It does not create logs or purchase them automatically. Uploaded forestry storage props (wood barrels, boxes, crates, deposits, containers and firewood sheds) add 20 unique-item inventory slots each while their timber stand is selected. Storage installed at another stand does not increase the active stand's carrying capacity.

## Stackable inventory

Inventory capacity is measured in unique item types, not units. A stack of 100 logs occupies one slot; one each of 12 different item types occupies 12 slots. Buying more of an item already owned, harvesting additional logs, and receiving additional units of an existing material stack do not consume another slot. Backpack, belt and home storage bonuses continue to increase the number of distinct item types that can be carried.

## Crafting integration

Finished planks and boards remain the inputs for supported furniture, camping and tool recipes. Raw logs are not substituted for refined lumber in those recipes.

## Source of truth and validation

- Inventory capacity and stacking: `src/systems/inventory.js`
- Timber stands, facilities and production: `src/content/catalogs/forestry.js`, `src/systems/forestry.js`
- Home wood planer: `src/systems/property.js`
- Action wiring and player interface: `src/core/action-registry.js`, `src/app.js`, `index.html`
- Regression coverage: `tests/forestry-growhouse-gang-visuals.test.js`, `tests/crafting.test.js`

Run `npm test`, `npm run validate:content`, `npm run simulate -- --seed 20261231 --days 30`, and `npm run build:pages` after changes to inventory or forestry.

## Forestry scene artwork and image adjustment

Forestry uses a dedicated live canvas preview with the same responsive, high-DPI rendering approach as the Vehicle Studio. It is not tied to a generated or bundled scene illustration. Scene definitions live in `src/systems/forestry-preview.js`; each timber stand has an editable local image path plus `focalX`, `focalY`, `zoom`, and overlay settings. Add your own high-resolution WebP image at the configured path (or change the path to an existing local asset). The renderer uses cover cropping and the focal/zoom values to frame the image without stretching it, and renders at up to 2× the device pixel ratio. Missing images show a neutral scene fallback rather than a misleading emoji or low-resolution substitute. The selected timber stand is saved with the career and changes the preview background.

Recommended image drop locations (add your files, then paste the matching path into Adjust scene image):

- `assets/environments/forestry/pine-ridge.webp`
- `assets/environments/forestry/hardwood-grove.webp`
- `assets/environments/forestry/old-growth-basin.webp`
- `assets/environments/forestry/cedar-highlands.webp`

Supported scene artwork: WebP, preferably 1600×900 or larger. Keep the source image at full resolution; the renderer performs responsive cropping.
