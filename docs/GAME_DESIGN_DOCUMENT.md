# BUY THE BLOCK — Game Design Document Addendum 1.2.68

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

## Store artwork request list maintenance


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
The existing development store-image request list remains the single artwork request inventory. Update its entries against the current catalog and uploaded asset registry; preserve existing item IDs and original supplied artwork paths. Do not create replacement images or list a mapped asset as missing. Business category cards reuse the artwork already attached to their representative business listing; missing-artwork requests must identify the exact business/item ID and expected store asset.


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

### Satellite overview maps, exploration and asset preservation
- The three satellite overview maps (`satellite_overview01.png`, `satellite_overview02.png` and `satellite_overview05.png`) remain the original local source imagery. The repository copies are verified as 2048 × 2048; do not upscale or overwrite them to simulate 4096 × 4096 originals.
- The city satellite page pairs the three images with a live district activity directory. It reflects the six existing progression districts, unlock requirements, current district, unique cache discovery statistics, and existing travel/explore/search actions.
- Mission destinations are surfaced separately using each mission's recorded `location`, `locationId` and destination-area field. The mission destination-area vocabulary is not silently conflated with the six progression district names.
- Exact landmark pins and pixel coordinates remain disabled until the source images have verified landmark anchors and a documented image-coordinate transform. Venue names alone are not proof of a visible map position.
- Opening the map is read-only: it does not grant loot, generate missions, spend resources or mutate a save. Gameplay buttons call the existing action registry and retain existing resource, economy and progression rules.
- Ordinary city loot may prioritize missing items from offered mission supply requirements, allowing scavenging to support mission preparation without changing mission acceptance or reward rules.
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



## 1.2.77 Addendum — Satellite overview maps

- The Scope the Scene satellite overview retains the three supplied Newell Metro map images: `satellite_overview01.png`, `satellite_overview02.png` and `satellite_overview05.png`.
- Each source image is available at its original repository resolution and through a full-size viewing link. Original image files remain unchanged.
- The overview is paired with the existing district exploration information and current career state.
- Do not fabricate building pins, landmark positions or geographic coordinates. Exact overlays require verified source-map anchors and a documented image-coordinate transform.
- Opening the overview is read-only. Existing gameplay actions remain responsible for any travel, exploration or resource changes.


## Satellite map engine foundation

The three supplied satellite overview images are presented through one reusable map engine and three geographic configurations: Antelope Valley (map 01), Talladega (map 02) and Transylvania (map 05). Each configuration reflects the broad visible environment while retaining the original source image.

The map interface supports switching source maps, zooming, panning and toggling generic overlays for fields, roads/track, building areas, water/drainage and wooded areas. Generic feature selection emits a map-selection event. Generic building areas expose a search action that reuses the existing city loot action, stamina cost, district-weighted loot pool, inventory, cash and XP handling; the selected map/feature context is recorded in exploration statistics. This does not create a second loot system. Selecting the Talladega racing-circuit overlay opens the existing car-racing registration workspace; the Talladega Superspeedway entry is part of the existing racing catalog and uses its established vehicle, resource, result and progression rules. Viewing or selecting map features is read-only unless the player explicitly activates an existing gameplay action.

Map content is restricted to generic geographic areas. It must not identify actual businesses, create business listings, or add business-specific markers. Building areas are generic map regions, not business profiles. Field overlays do not imply ownership, crop type, or an implemented farm lifecycle.

The engine is not a parallel gameplay system. Any future field, loot, mission, transport or racing interaction must route through the existing authoritative game systems and preserve their save, inventory, resource and progression rules. The current source has Forestry timber-stand lifecycle logic and an abstract racing career, but does not yet have a general agricultural field lifecycle or ownership model. Do not present map fields as functioning farms until that integration is implemented and tested.

Normalized overlay shapes are visual interpretations of the supplied images, not surveyed field boundaries, georeferenced coordinates, property boundaries, legal access data or navigation routes. The original satellite image assets must remain unchanged.


## 1.2.78 Addendum — Vehicle and equipment marketplace consistency

### Vehicles
- Cars, trucks, vans, motorcycles and bicycles are presented together in one vehicle catalog. Do not create a separate Trucks destination when it contains no distinct catalog or behavior.
- Vehicle listings use the same compact, vertically stacked, one-column linked-card presentation as the other marketplace catalogs. Use the existing source artwork and preserve the dedicated vehicle profile/customization route.
- Keep owned vehicles in Inventory & Equipment; the Marketplace lists purchasable vehicles only.

### Trailers and cargo attachments
- Trailers and cargo attachments have one dedicated catalog, separate from road vehicles, machinery and implements.
- Do not append trailer listings or trailer headings to the bottom of vehicle, machinery, implements or unrelated catalog pages.
- Transport trailers and cargo attachments are excluded from MACHINERY_ASSETS so the same asset is not duplicated in Machinery and the trailer catalog. Their original artwork remains unchanged and their purchase/capacity behavior continues through the existing trailer system.

### Machinery and implements
- Machinery and Implements remain separate catalog destinations with their existing item-profile and purchase rules.
- Production facilities remain businesses. Transport attachments are not reclassified as powered work machinery or agricultural implements.

### Satellite-map geographic contract
- One reusable satellite-map engine serves Antelope Valley, Talladega and Transylvania through three geographic configurations over the preserved source images.
- Represent only generic fields/field areas, roads/intersections/access routes, generic building-location areas, open land, wooded areas and relevant waterways/drainage.
- Antelope Valley emphasizes irrigated fields, desert terrain, roads, generic development areas and water management. Talladega emphasizes the racing circuit, surrounding roads, generic facility areas, fields and woodland. Transylvania emphasizes agricultural fields, river/drainage features, rural roads and woodland.
- Do not add real-world businesses, business names, listings, commercial profiles or business-specific map markers. A building-location area is a generic geographic interaction area, not a business. A field is not automatically a farm business.
- Map interactions must call existing farming, loot, mission, exploration, transport, inventory and progression systems. Do not add a parallel gameplay system. Until an authoritative agricultural field ownership/access and crop lifecycle is implemented, field overlays remain geographic features rather than functioning farm entities.
- Preserve all three original satellite images byte-for-byte. Overlay geometry remains approximate image-space interpretation, not surveyed or georeferenced property boundaries or navigation routes.