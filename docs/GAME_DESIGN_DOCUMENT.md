# BUY THE BLOCK · Game Design Document

**Implementation baseline: 1.2.65**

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

## Economy, inventory and crafting

The economy connects employment, business income, purchases, trading, production and expenses. Inventory capacity counts **unique item types**, not total units. Copies of the same item stack in one slot. Crafting recipes consume their defined materials and produce their specified outputs; material artwork is displayed in the Marketplace and inventory interfaces through the shared catalog image renderer. The Crafting directory presents vertically stacked category cards, each opening a dedicated category page. Each available recipe is a stacked linked card with its own detail page showing the output, station, level requirement, ingredients and quantities, and the existing craft action.




## Salvaged metal, help and icon integrity (1.2.58)

Industrial salvage is represented by three independent pallet materials with unique item identities and source artwork: sorted steel scrap, mixed-metal salvage and heavy metal offcuts. Scavenging can recover each separately; metalwork, furniture and repair recipes consume their corresponding materials. Legacy saves migrate the former generic scrap-metal quantity across the new catalog while preserving total quantity.

Every authored player guide belongs inside the shared collapsible Help & instructions disclosure on its page. The shared page renderer moves authored guide content into that disclosure so guides do not appear as standalone gameplay cards. Navigation, page-section and system icons must resolve through the registered icon map; unknown identifiers are treated as implementation errors, not silently substituted.

See [1.2.58 release notes](../releases/v1.2.58.md).

## Commercial investments, business fixtures and underground progression (1.2.57)

Commercial storefront assets are classified as passive commercial investment properties, operating businesses, or small installable fixtures. Investment properties accrue passive rental income through the business portfolio; arcade machines, ATMs and food pantries are fixtures that can only be installed at eligible operating businesses. Company01 shells, banks, pharmacies and four-bay garages are not fixture targets. The Bank and Hospital directory cards use their supplied bank and pharmacy storefront images.

Buyer leads are persistent save-state data and must survive state normalization. The Underground guide is part of the common collapsible Help & instructions disclosure. All street-network activities and all 19 progression mission contexts require tiered lab products; the inventory is consumed when the activity starts or the mission is accepted.

See [1.2.59 release notes](../releases/v1.2.59.md).

## Home amenities, workshops and property gatherings

Home amenities are organized into permanent property buildings, furniture and gatherings, and workshop stations. The Home Wood Planer is a residential improvement in the Woodworking & carpentry category and continues to process stored logs while the player lives at the upgraded residence. Garages, utility huts and storage buildings increase usable property storage; portable crates, barrels, buckets, caged containers and palletized goods remain inventory supplies and are not property fixtures. Locked containers are reserved for random-find and loot-cache visuals.

Tables and chairs are home additions with team-building, gang-morale and meeting buffs. Office-desk artwork identifies the computer/study station. Carpentry-table artwork identifies craftable carpentry stations, while the dedicated workbench configuration represents the garage workbench. Carpentry and woodcraft recipes remain hidden until the player crafts and installs a compatible station. Food preparation remains a distinct category from general crafting.

Greenhouse production requires a reusable watering can as equipment. Automotive workshops can produce palletized racing parts, including engine, tire, spark-plug and fastener pallets. Mission contracts can require wooden crates, barrels, buckets and caged containers as transport and site supplies.

See [1.2.60 release notes](../releases/v1.2.60.md).

## Forestry and lumber

Forestry is a persistent resource-gathering and processing system. Chopping costs one stamina. Logs are stackable inventory items. Forestry rank increases the planks and boards obtained per log, while commercial mill tiers increase production speed and output. The Forestry directory separates Machinery from Assets, with individual detail pages for each listed item. The Newell Lumber Mill is acquired as a business through the Businesses catalog; business ownership activates the commercial lumber-processing line and its passive business income. Commercial sawmills are not sold as forestry work machinery. Refined lumber is consumed by supported carpentry, furniture, outdoor and tool recipes.

See [Forestry and Lumber](development/forestry-and-lumber.md).

## Labs and fictional cannabis growhouses

Research labs and growhouses are distinct purchasable production facilities. A facility can only start recipes assigned to its facility type. Growhouses produce fictional in-game cultivars through timed batches. Production requires the catalogued seed, grow-medium and nutrient-kit inputs; completed batches add the cultivar output to the player's inventory.

The growhouse progression includes Pine Ridge, Riverfront and Industrial facilities, and the Pine Kush, River Haze, Midnight OG and Citrus Diesel cultivar outputs. Facilities, cultivars and production inputs use their retained local raster artwork (PNG or WebP) through the shared catalog image renderer. SVG artwork and references are not used; available supplied artwork is never replaced with generated images, emoji or text placeholders.

See [System and Section Artwork](development/system-and-section-artwork.md) and the [Asset Standard](development/asset-standard.md).

## Crews, gangs and combat

Gang members have their own health, recovery, equipment and vehicle assignments. Ready members participate in encounters while injured members recover. Hospital treatment and payment update member health and availability. Equipment and assigned vehicles use the same catalog artwork as the rest of the game.

## Vehicles and racing

Vehicles are owned assets with persistent condition and configuration. Racing and customization are dedicated activities with progression, race records and vehicle-specific attributes. The interface opens subsystem pages rather than nesting unrelated gameplay inside directory cards.

## World exploration and city systems

The city directory provides access to dedicated locations and services. Searching the city can reveal loot and discoveries; rewards are recorded in the save and inventory. Markets, services, businesses, education, housing, racing and other destinations remain separate subsystems connected by player progression.

## Visual asset integrity

The visual system uses the original supplied raster artwork as its source of truth. Image mappings must point to the exact repository file that represents the relevant catalog item, business, property, vehicle, environment or location. Do not crop, resize, re-encode, rename, substitute or generate replacement artwork.

The location artwork registry is `src/content/catalogs/location-artwork.js`:

- Newell Metro overview: `assets/environments/street.webp`.
- The Bottom: `assets/property-housing/store_residentialHouse03.png`.
- Market Row: `assets/commercial-property-business-locations/store_farmersmarket.png`.
- Rail Yards: `assets/industrial-construction/store_warehouse01.png`.
- Uptown: `assets/commercial-property-business-locations/store_officeBuilding01.png`.
- Riverfront: `assets/property-housing/store_riverhome02.png`.
- The Cut: `assets/commercial-property-business-locations/store_sellbuyWarehouse.png`.
- Gang-spot cards use `assets/environments/underground.webp` as a location scene, not as an individual gang portrait.

The former 64 × 64 system atlas had only 16 × 16 pixels per cell and must never be enlarged into profile, character, gang or location artwork. Large scenes use the supplied full-size scene files; transparent building PNGs retain their original pixels and are displayed with containment rather than destructive cropping. Compact semantic glyphs remain compact glyphs.

The repository does not contain a dedicated player, contact or gang-member portrait pack. Do not label an environment image or generic icon as an individual portrait. Add person or gang portraits only when matching user-supplied source files are present. Keep the Neighborhood Corner Store (`store_convenStore.png`) distinct from the Small Grocery Store (`store_smallGroceryStore.png`).

## Marketplace card and item artwork rules

Marketplace, inventory, weapon, vehicle and specialty listings use a shared card structure. Item artwork frames are square and use `object-fit: contain` so supplied source images remain undistorted. Specialty & Limited Inventory is a dedicated Marketplace category and must not be repeated on the items, vehicles or weapons pages.

The temporary fallback for catalog entries whose image was previously an emoji is the supplied `assets/forestry-lumber/store_woodenCrate04.png`. Packaging Supplies explicitly uses that same crate. This fallback is temporary; replace it only when a matching user-supplied `store_` image is provided. Do not generate replacement art or infer a mapping from a similar filename.

See [Store Image Request List 1.2.51](development/STORE_IMAGE_REQUEST_LIST_1.2.51.md) for every catalog item that still lacks a `store_` image mapping, including existing non-store raster artwork, missing image mappings and initial vehicles using progression artwork.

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

## Location and destination artwork consistency (v1.2.59)

The Scope the Scene directory, Hit the Block destination cards and dedicated city destination pages must use the same source-backed visual identity for a location. Bank and Hospital use their supplied storefront/building images (`store_bank.png` and `store_pharmacy.png`) on both the directory and destination surfaces. Hit the Block cards use matching business, industrial, forestry, environment or vehicle artwork rather than generic UI glyphs. Generic system icons remain appropriate only where no matching source artwork exists (for example, the horse-track destination currently has no supplied horse/stable building image). Existing uploaded assets are reused in place and must never be renamed, overwritten or replaced as part of a mapping correction.


## Dedicated crafting and forestry catalog navigation (1.2.60)

Crafting categories and available recipes are separate navigable levels rather than a single flat recipe grid. Category and recipe cards are vertically stacked, keyboard-accessible linked controls. Each recipe has a dedicated detail page and retains its existing material consumption, station gating, level requirement and craft action. Forestry similarly separates work machinery from site assets. The commercial Lumber Mill is a named purchasable business, not an item in the forestry machinery catalog. The Home Wood Planer remains a residential amenity and does not become a commercial mill purchase.

See [1.2.60 release notes](../releases/v1.2.60.md) and [Crafting and Forestry Catalog Pages](../BUY_THE_BLOCK_1.2.60_CRAFTING_FORESTRY_CATALOG_PAGES.md).


## README and release-note presentation (1.2.61)

The README opening prioritizes the product introduction, launch link and player onboarding. Version history does not appear in the opening section. All release notes are consolidated under a dedicated Changelog heading near the end of the README. The overall history disclosure and each individual version entry use collapsed-by-default native details/summary disclosures. Preserve historical entry wording and links when updating the changelog. Automated coverage in `tests/readme-changelog.test.js` verifies that version notes stay out of the opening, all entries remain present and individually collapsible, and the disclosures are balanced.


## Neighborhood Missions navigation and contracts (1.2.62)

The Neighborhood Missions landing page is a navigation-only hub. It presents seven vertically stacked linked cards: Active Mission, Mission Board, Story Chapters & Rivalries, Mission-Type Mastery, Completed Missions, Reward Records and Mission Guide. Each card opens its own dedicated destination page; mission data, objectives, records and instructions do not render underneath the hub cards. Each destination returns to the hub.

Mission quantities for delivery, bulk-order, restock and logistics categories scale upward in level bands. Higher-volume delivery and restock contracts require an owned cargo van with sufficient cargo capacity. Bulk orders can require heavy trucks; logistics runs require dump trucks. Very large loads require the owned Steel Drop-Deck Utility Trailer, which adds 240 cargo capacity. Vehicle class, capacity and trailer requirements are validated when accepting and completing a contract.

## Forestry machinery and Items Market (1.2.62)

Items Market owns the centralized Machinery & Work Equipment directory for Forestry and industrial machinery. The Forestry page links to this dedicated marketplace page rather than duplicating machine purchase listings. Industrial equipment purchases remain tied to an owned Industrial & Logistics facility. Commercial sawmill premises remain a separate business purchase and must not be reclassified as Forestry work machinery.

Owned forestry loaders add two logs to a tree harvest; circular and table saw machinery add one log. Bonuses stack with the selected timber stand's base yield. The commercial Newell Lumber Mill continues to operate through its separate business ownership and production path. The residential Wood Planer remains a Home Improvement amenity.

## Asset integrity and environment imagery (1.2.62)

The verified source registry remains 483 tracked image assets. Original image paths and artwork are preserved. The general environment backgrounds already use WebP. Transparent Forestry prop/product sprites remain in their original PNG format; they are not blindly re-encoded because alpha, edge quality and source identity must be preserved. Additional image paths that do not resolve to actual repository files are not registered as usable assets.


## Centralized machinery purchasing (1.2.63)

All Forestry and industrial work-machine purchase listings are centralized in Items Market → Machinery & Work Equipment. Forestry and industrial business pages do not duplicate machinery purchase controls. Industrial business profiles show the count of owned work machines and retain storage/site-fixture installation and removal, plus a direct link to the machinery marketplace. The marketplace displays per-facility ownership and only offers purchase controls for facilities that do not already own the machine. Utility trailers remain in Vehicles → Trailers rather than being classified as machinery.


## City search, mission coherence and branded factories (1.2.64)

Bulk-order missions select merchandise, business-appropriate requester titles and retail/market fulfillment destinations as a coherent set. Bulk-order requirements use ordinary sealed shipping cases rather than unrelated contraband stock. The City home page provides a top-level Search the City card and renders search history in that card; city searches do not invoke random fight-screen ambush routing. Four supplied commercial-property images represent the Smucker’s, Jif peanut butter, Smart Glass and Folgers Coffee production factories. Each factory has a dedicated production type, manufacturing recipe, input materials and finished inventory product. The fifth image, store_dealership04, is reserved for the $85,000 Vehicle Dealership. The Afterhours Exchange, Backroom Lounge, Private Research Lab and Corner Laundromat retain their explicitly assigned supplied business artwork.


## Machinery marketplace and timber stand destination pages (1.2.65)

The Items Market → Machinery & Work Equipment page is the single catalog destination for work machinery. The canonical asset registry includes all 55 supplied PNG files from `assets/machinery`, alongside the supported forestry and industrial machinery assets. Each machinery card uses its corresponding original uploaded image at a legible, contained display size. The category navigation tile uses supplied machinery artwork, and the dedicated marketplace page uses the forest environment hero image. Machinery-directory equipment is purchasable through the centralized marketplace and stored as owned work equipment; supported forestry loaders and feller-bunchers contribute their configured timber harvest bonuses. Industrial equipment retains its facility ownership requirements.

Forestry & Lumber is not a machinery or forestry site-asset catalog. It presents five separate stacked Timber Stand destination cards. Each unlocked card opens a dedicated location page with its own supplied woodland environment image, location description, player-level and Forestry-rank gates, harvest range and Chop Wood action. Existing stamina costs, inventory limits, Forestry progression and lumber processing continue to apply.

The complete manually uploaded gameplay asset registry now contains 538 images across eight folders, including 55 machinery images. The service worker precaches 979 current application, wiki, documentation and asset files under the 1.2.65 cache version.
