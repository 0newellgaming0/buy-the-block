# BUY THE BLOCK · Game Design Document

## Product vision

BUY THE BLOCK is an offline-first urban life and crime role-playing game. The player builds a character, develops skills, earns and manages money, acquires assets, explores Newell Metro, builds relationships and crews, and chooses how to progress through legitimate and underground opportunities.

The browser application is the playable product. Core gameplay and saves run locally; the hosted HTTPS experience supports reliable asset loading, service-worker caching and installation through supported browsers, including iOS Safari.

## Design pillars

1. **Player-directed progression:** career, education, business, property, racing, exploration and underground paths can develop in parallel.
2. **Connected simulation:** money, inventory, skills, reputation, heat, stamina, facilities and production have shared consequences.
3. **Persistent ownership:** owned property, vehicles, businesses, facilities, inventory and production state remain part of the player's save.
4. **Readable visual language:** catalog items and facilities use actual local artwork, consistent image tiles and meaningful pictograms—not text placeholders.
5. **Offline-first delivery:** the standalone app, local assets, persistent browser save and service-worker shell support continued play after initial loading.

## Core gameplay loop

1. Explore the city and open a dedicated subsystem.
2. Choose an activity, contract, purchase, production batch or encounter.
3. Spend the required time, money, energy, stamina or materials.
4. Resolve the action and receive items, income, experience, progression or ownership.
5. Reinvest rewards into skills, equipment, facilities, property, vehicles and new opportunities.

## Player progression

Character attributes and skill points support work, education, crafting, combat, racing and social systems. Street Reputation and Heat are distinct progression tracks. Each has at least ten ranks and five levels per rank; level and rank advances award skill points.

## Employment and career progression

Employment connects named businesses to playable career positions. Each position uses the employer's supplied business-building artwork, has its own entry requirements and shift costs, provides passive income and passive Intelligence, Manual Labor and Endurance XP while employed, and awards immediate gains when the player works an Energy-consuming shift. Promotions can be reached through shift experience or the relevant working-stat milestones. Job points unlock employer-specific buffs that improve pay, Energy efficiency, passive income or working-stat growth.

## Underground market and player sales

The Underground progression path combines tier-gated activities with a player-directed buyer and sale loop. Players source fictional trade goods, find limited-time buyer leads, compare requested quantities and payouts, accept one buyer order, fulfill it from inventory and manage the resulting heat. Successful sales pay cash and award XP and reputation; cancelling an accepted order does not consume stock. Mission and opportunity cards explain their costs, risks, objective sequences and rewards before the player commits.

## Economy, inventory and crafting

The economy connects employment, business income, purchases, trading, production and expenses. Inventory capacity counts **unique item types**, not total units. Copies of the same item stack in one slot. Crafting recipes consume their defined materials and produce their specified outputs; material artwork is displayed in the Marketplace and inventory interfaces through the shared catalog image renderer.

## Forestry and lumber

Forestry is a persistent resource-gathering and processing system. Chopping costs one stamina. Logs are stackable inventory items. Each processed log produces rank-scaled planks and boards plus one stack of firewood. Commercial mill tiers increase processing speed and the plank/board output. Supplied board-stack and firewood-stack PNGs are product artwork only and are not installable world props. Refined lumber is consumed by supported carpentry, furniture, outdoor and tool recipes.

See [Forestry and Lumber](development/forestry-and-lumber.md).

## Labs and fictional cannabis growhouses

Research labs and growhouses are distinct purchasable production facilities. A facility can only start recipes assigned to its facility type. Growhouses produce fictional in-game cultivars through timed batches. Production requires the catalogued seed, grow-medium and nutrient-kit inputs; completed batches add the cultivar output to the player's inventory.

The growhouse progression includes Pine Ridge, Riverfront and Industrial facilities, and the Pine Kush, River Haze, Midnight OG and Citrus Diesel cultivar outputs. Facilities, cultivars and production inputs use their retained local WebP or SVG artwork through the shared catalog image renderer; available artwork is never replaced with emoji or text placeholders.

See [Growhouses and Cultivars](development/growhouses-and-cultivars.md).

## Crews, gangs and combat

Gang members have their own health, recovery, equipment and vehicle assignments. Ready members participate in encounters while injured members recover. Hospital treatment and payment update member health and availability. Equipment and assigned vehicles use the same catalog artwork as the rest of the game.

## Vehicles and racing

Vehicles are owned assets with persistent condition and configuration. Racing and customization are dedicated activities with progression, race records and vehicle-specific attributes. The interface opens subsystem pages rather than nesting unrelated gameplay inside directory cards.

## World exploration and city systems

The city directory provides access to dedicated locations and services. Searching the city can reveal loot and discoveries; rewards are recorded in the save and inventory. Markets, services, businesses, education, housing, racing and other destinations remain separate subsystems connected by player progression.

## Application architecture

- `index.html`, `styles.css`: application shell and presentation.
- `src/app.js`: interface rendering and event routing.
- `src/core/`: game engine, state, determinism and shared foundations.
- `src/content/catalogs/`: data-driven game content and image references.
- `src/systems/`: gameplay rules and state transitions.
- `assets/`: local interface, catalog, environment and application artwork.
- `tests/`: gameplay, content, visual asset, workflow and documentation regression checks.
- `scripts/`: validation, simulation, PWA, Pages and workspace packaging.

## Quality and release requirements

A request is not ready for release until content validation, unit/regression tests, deterministic simulation, PWA/Pages build, browser smoke tests and complete workspace packaging pass. Documentation must identify the authoritative source files and regression coverage for each changed system.

The request-specific branch is merged into `main` only after the parallel `developer` workspace has also passed its regression, documentation and packaging checks. The `developer` branch itself is never merged into `main`.

## 1.2.69 Addendum

### Business directory navigation
Business portfolio navigation is a two-level directory. The first level presents business categories as vertically stacked, full-card links. Selecting a category opens only that category's business listing cards; selecting a listing opens its existing dedicated business profile. Category assignment follows each listing's existing category metadata. Investment properties are grouped separately so passive property investments are not conflated with operating businesses. Existing business IDs, artwork, purchase values, ownership state, and profile actions remain authoritative.

### Save persistence and overwrite protection
- Validate the complete save structure and schema version before every write; reject malformed or newer-version data.
- Preserve the previous known-good save before replacing the current save.
- Never overwrite a corrupt or incompatible primary save with a newly initialized game state. Keep the original bytes intact and require an explicit recovery, import, or Reset Game action.
- On load, recover from the validated previous save when the primary save is damaged; do not downgrade a save created by a newer game version.
- An explicit Reset Game action writes a reset tombstone so stale IndexedDB snapshots cannot resurrect deleted progress. The tombstone clears only after a new valid save is committed.
- Apply the same validation to IndexedDB recovery, save import, and export.
- Autosave, XP-triggered saves, setting changes, and page lifecycle saves must all pass through the same guarded write path.

### Store artwork request list maintenance
The existing development store-image request list remains the single artwork request inventory. Update its entries against the current catalog and uploaded asset registry; preserve existing item IDs and original supplied artwork paths. Do not create replacement images or list a mapped asset as missing. Business category cards reuse the artwork already attached to their representative business listing; missing-artwork requests must identify the exact business/item ID and expected store asset.


## 1.2.70 Addendum

### Machinery marketplace consistency
- Machinery cards retain the existing one-column linked-card navigation pattern, but their original artwork is displayed in a full square image frame matching the standard item artwork proportions.
- Selecting a machine opens its dedicated equipment profile. The profile links to a separate purchase page that shows the purchase type, price, level requirement and the correct player-equipment or owned-facility purchase action.
- Forestry/work machines are player-owned equipment. Industrial facility equipment is purchased for an owned industrial business. Neither flow may classify a factory building as a machine.
- Cement factories, ironworks, oil plants, refineries, quarries and stone/debris crushers are production businesses. They appear in the Business directory, never in Machinery & Work Equipment.

### Large-scale factory production
- Production factories use timed, recipe-based batches analogous to crafting, but operate at business scale and consume actual inventory inputs.
- Factory recipes specify inputs, quantities, outputs, batch duration and required facility equipment. Completed goods are collected into player inventory.
- Factory ownership also uses the existing business economy, income collection, repairs, upgrades, staffing/protection and business-mission systems.
- Oil plants produce crude-oil stock; refineries convert crude oil into fuel and industrial lubricant; quarries extract raw stone; crushers grade aggregate; cement plants produce concrete batches; and ironworks fabricate structural steel.

### Monthly promotional code schedule
- Generate the monthly code at the next top-of-hour UTC workflow boundary whenever the current calendar month has no code. If the first scheduled run is missed, the next hourly run generates it.
- The code becomes active at its generated hourly boundary and expires exactly seven days later.
- The hourly workflow is idempotent and produces no more than one code per calendar month.
- Updating the monthly catalog forces a new service-worker cache generation so offline players receive the current code.

### NGNCM save metadata
- NGNCM silently records when Cheat Mode is first enabled on a save and the player's level at that moment.
- The record is stored with the save and remains available after Cheat Mode is disabled.
- NGNCM is informational only. It does not alter progression, rewards, access, missions, economy or any other gameplay behavior.

### Starting business ownership
- A new game begins without ownership of Neighborhood Corner Store. The store remains available as a business listing and must be purchased before its stock, pricing, operations and income controls become active.
- Previously purchased legacy businesses remain preserved by the existing save migration.

### Catalog copy
- Item and business descriptions describe the actual product, service, operation or player-facing use. They must not describe the image or artwork used to illustrate the listing.

## Marketplace catalogue interaction standard

### Player-facing presentation
Every categorized marketplace listing is presented as a vertically stacked linked card. The catalogue is a navigation surface, not a purchase form. A card contains the item's original artwork, name, category, price or ownership state, and level requirement. The full card is the activation target and opens the dedicated item profile.

### Dedicated item profile
The item profile is the authoritative purchase surface. It contains the detailed asset presentation, relevant stats and eligibility, quantity controls where supported, and the purchase action. Do not duplicate purchase buttons or quantity inputs in the catalogue list.

### Machinery & Work Equipment
Machinery listings use the same card component, spacing, one-column layout and dedicated-profile navigation as ordinary items and weapons. Work machinery remains purchasable by the player and stored in forestry equipment state. Industrial machinery remains purchasable only for eligible owned Industrial & Logistics facilities and is tracked against that facility. A common presentation must not collapse these distinct ownership rules.

### Responsive and accessibility requirements
- One column at all viewport widths; no auto-fit multi-column marketplace grids.
- Full-card keyboard-accessible button semantics with visible focus.
- Original uploaded artwork paths remain canonical; do not replace source assets to solve layout defects.
- Card copy wraps within its content column without horizontal overflow.
- Profile back navigation returns to the originating marketplace category.

### Out of scope
Timber-stand destination cards, residential amenities, commercial lumber businesses, and decorative building artwork are not machinery marketplace listings.

## 1.2.71 Addendum

### City search and discovery progression
- Search the City and citywide loot discovery actions each consume exactly 4 Stamina.
- Do not show or retain a city-search history. Existing unique discovery records are migrated into player progression statistics, then legacy search-history rows are cleared.
- Unique discoveries are tracked once per location in the player's exploration progression statistics and are not duplicated by repeat searches.

### Independent career save slots
- Players can maintain up to ten independently named career slots in browser storage.
- Each slot owns its own save data and recovery backup. Switching careers saves the active career before loading the selected slot.
- Starting a new career initializes a fresh player and never inherits the previous career's NGNCM marker.
- Importing a save replaces only the selected career slot and clears imported NGNCM metadata.

### NGNCM cheat-mode metadata
- NGNCM silently records the first activation of Cheat Mode for the current career save and the player's level at activation.
- The marker remains informational metadata for that save only. It must not affect rewards, access, missions, economy, progression or other gameplay behavior.
- Disabling Cheat Mode does not erase the marker from the same save. New careers and imported saves begin unflagged.

### Satellite overview maps and asset preservation
- The three satellite overview maps are displayed in the city as source material for geographic review. The current GitHub PNG copies have been verified as 2048 × 2048; do not upscale or overwrite them. If original 4096 × 4096 files exist, replace the repository copies only after their provenance and dimensions are verified.
- A canonical SHA-1 Git-blob baseline records the existing 762 image assets. Tests fail when a baseline image is missing or modified without an intentional baseline update.
- Navigation, page-section and system icon references must resolve to registered icon assets. Every neighborhood must resolve to its mapped source artwork.

### FS25 Companion interoperability contract (future integration)
- The planned Companion reads an offline complete FS25 savegame folder together with the associated map and mod metadata; an in-game mod is not required for the first offline-reader stage.
- The reader should resolve career, farm, placeable, item, farmland, field, economy and player data from the savegame XML and associated map/mod files.
- BUY THE BLOCK imports only explicitly supported career, progression, farm/business, production and financial context. Vehicle, implement and equipment ownership or state must never be connected or transferred.
- The future FS25-compatible BUY THE BLOCK mod is a separate coordinated deliverable. The current browser game's JSON bridge is not represented as a complete FS25 savegame parser.

### Forestry and neighborhood destinations
- Forestry is a timber-stand directory with separate destination cards and dedicated harvesting pages. Commercial lumber production belongs in Businesses and Factories; the residential Wood Planer belongs in Home Amenities.
- Neighborhood cards use their mapped neighborhood artwork. Neighborhood improvements must be presented as a separate destination with linked item cards and dedicated item viewing and purchasing surfaces, including benefits that apply in the selected neighborhood.
- Neighborhood improvements are stored independently by neighborhood. Players browse stacked project cards, view a dedicated project profile, review a separate purchase page, and see the local benefit before purchase. Purchased projects affect only their selected neighborhood; transit access, exploration foot traffic, green space and resident engagement contribute to local gameplay. Project access is mission-first: the required assignment categories and mastery thresholds reuse the existing Hustle & Opportunity mission system rather than creating a parallel mission tab.
- The Machinery catalog uses square item cards with linked detail and purchase pages. Industrial production factories remain businesses, while only actual powered machines, implements and transport equipment appear in machinery.
- Large-scale factory recipes can declare required facility equipment. Cement production requires a purchased cement mixer before a batch can start.
- Monthly promotion generation runs at the hourly boundary when the current UTC month has no code. A manually dispatched generation starts at the next top-of-hour, and each promotion expires exactly seven days after its start.

## 1.2.72 Addendum — Accessibility and marketplace directories

- Added persistent visual accessibility controls: interface font scaling from 100% to 160%, color-vision support profiles, and a user-selected theme color. The chosen color drives both primary and secondary theme variants and updates page backgrounds, cards, panel surfaces, borders and accent text.
- Standardized top-level page headers and converted the marketplace root into stacked category cards with gameplay-effect summaries.
- Replaced the Items & Supplies category dropdown with stacked linked cards and added Cars, Trucks, Trailers, Machinery and Implements entry cards to the Vehicles market.
- Removed the redundant machinery purchase-review step label while retaining the dedicated item profile and purchase page.
- Strengthened image integrity validation to compare every tracked image's Git blob hash against the reviewed immutable asset baseline. Image filenames merely being present no longer satisfies the integrity test.
- No original image assets were intentionally modified.


## 1.2.73 Addendum

### Marketplace navigation and inventory correction

Marketplace category pages are navigation surfaces only. They must not render available item, vehicle, trailer, machinery, or implement listings alongside the stacked category cards.

- Marketplace root cards use the matching, already-committed store/catalog artwork. Do not substitute CSS icon glyphs, emoji, or newly invented icons.
- Items & Supplies, Vehicles, and Machinery landing pages contain only their stacked category navigation. Listings appear on their separate catalog destinations.
- Cars, trucks, and trailers open their own vehicle catalog views. Machinery and Implements open separate catalogs.
- Owned player vehicles are shown only in the Inventory & Equipment panel, never in Marketplace.
- A machinery catalog card opens its dedicated item view-and-purchase profile. The profile includes the correct player or facility purchase action. There is no separate intermediate purchase-review page.
- Cement factories, oil plants, refineries, stone crushers, and other production facilities remain production businesses and are not reclassified as machinery.
- Preserve source artwork files and paths byte-for-byte. Layout corrections must not alter asset binaries.
