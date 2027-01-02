# Forestry and Lumber · Version 1.2.68

## Player navigation

Forestry is available from the primary navigation (**🌲 Forestry & Lumber**) and **Hit the Block → Forestry & Lumber**. The forestry workspace shows timber stands, progression, stored logs and refined lumber. Machinery purchases are centralized in Items Market → Machinery & Work Equipment; the Forestry machinery shortcut routes to that dedicated marketplace page.

## Timber stands and harvesting

| Stand | Player level | Forestry rank | Logs per chop | Stamina per chop |
|---|---:|---:|---:|---:|
| Pine Ridge | 1 | 1 | 1–2 | 1 |
| Hardwood Grove | 5 | 2 | 2–3 | 1 |
| Old Growth Basin | 10 | 3 | 2–4 | 1 |
| Cedar Highlands | 15 | 4 | 3–4 | 1 |

Every successful chop costs exactly **1 stamina**, regardless of stand. The player must still meet the stand's player-level and Forestry-rank requirements. Each log grants 10 Forestry XP; a successful chop also grants 2 player XP. Every fifth chopping session increases manual labor by one.

## Machinery marketplace and harvest bonuses

All work machinery is purchased from the shared **Items Market → Machinery & Work Equipment** catalog. Forestry-lumber, machinery and industrial-construction source folders do not create separate marketplace item types: every machine uses the same Work equipment card, price and level gate, purchase action and owned state. The Forestry workspace links to this shared page rather than duplicating machinery listings. Owned loaders increase each chop by two logs; owned circular/table saw machinery increases each chop by one log. These gameplay bonuses do not change the common marketplace listing or ownership behavior. Bonuses stack with the selected timber stand's normal random yield. Machinery does not replace stamina costs or player-level/Forestry-rank access checks.

The commercial Newell Lumber Mill remains a separate business acquisition. Sawmill buildings and log-stack product artwork are not sold as Forestry work machines. The Home Wood Planer remains a Home Improvement amenity.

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

## Artwork and page presentation · 1.2.68

The Commercial Lumber Mill card uses `assets/commercial-property-business-locations/store_carpentry.png`. The Home Wood Planer uses `assets/forestry-lumber/store_tableSaw_PREFAB.png` on its home-upgrade category and item presentation; it remains a home improvement, not a forestry machine listing.

The Forestry workspace presents Recent harvests in a collapsed disclosure. Forestry help and Lumber processing help are separate collapsed disclosures. Timber stand destination cards continue to use the dedicated woodland environment images and open the corresponding Chop Wood page.

## Forestry scene artwork

The five timber-stand previews are composed from the supplied `assets/forestry-lumber/` PNG artwork. Each stand uses its own uploaded tree, stump, timber-stack, shed or sawmill composition, and installed site assets are drawn into the same live scene. The renderer does not substitute vehicle garages, showrooms, streets or racing environments for forest artwork. Source PNGs remain unchanged and are loaded at their committed paths; the canvas scales them responsively at up to 2× device pixel ratio.


## Marketplace card and profile standard · 1.2.68

Machinery & Work Equipment follows the marketplace catalogue navigation standard: one vertically stacked linked card per listing, with original asset artwork, name, price/ownership summary and level requirement. Selecting a card opens its dedicated item profile. The profile owns the purchase action; work machinery uses the forestry equipment purchase action, while industrial machinery remains tied to an owned Industrial & Logistics facility. Do not place purchase buttons inside catalogue cards or create a separate multi-column machinery layout.
