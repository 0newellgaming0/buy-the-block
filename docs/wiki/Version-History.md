# Version History

## 1.2.78 — Vehicle and equipment catalog consistency

- Consolidated cars, trucks, motorcycles and bicycles into one vehicle catalog; removed the redundant Trucks destination.
- Standardized vehicle listing cards to the compact stacked marketplace presentation using the existing supplied artwork.
- Moved trailers and cargo attachments into a dedicated catalog and removed their duplicate machinery classification.
- Preserved existing vehicle profiles, purchase actions, owned-vehicle inventory and trailer capacity behavior.
- Documented the reusable satellite-map engine contract: three geographic configurations, generic geographic locations only, and gameplay actions routed through existing systems.


## 1.2.77 — Satellite overview maps

- Updated the player README and in-game version history for the satellite overview.
- Preserved the three Newell Metro satellite source images and added full-size viewing links.
- Connected the overview to existing district exploration information without inventing landmark coordinates or altering the original image files.


## 1.2.67

- Unified machinery, forestry-lumber and industrial-construction work equipment under one standard Items Market card and purchase flow; removed forestry-specific marketplace labels and copy.
- Expanded work-equipment purchase validation and aligned price calculations across the registered machinery catalog.
- Updated the application and package-lock versions, README, in-game Library asset-registry guidance, Forestry development guide and player Wiki.
- Preserved timber-stand harvesting, commercial Newell Lumber Mill ownership and Home Wood Planer upgrades as separate gameplay systems.
- Added regression coverage for common machinery presentation, cross-folder purchase eligibility, asset-backed artwork and persistent ownership.

## 1.2.66

- Rebuilt Home Upgrades as stacked linked category cards that open dedicated item-and-upgrade views while preserving item profiles, tier gating and installation actions.
- Registered `store_carpentry.png` in the commercial-property-business-locations directory for Newell Lumber Mill and mapped `store_tableSaw_PREFAB.png` to the Home Wood Planer.
- Registered the remaining eight commercial-property images and 72 road-vehicle images, bringing the canonical registry to 619 assets across eight directories; new storefront/building assets are passive investment properties and all 170 road vehicles are purchasable catalog entries.
- Made Recent harvests, Forestry help and Lumber processing help collapsed disclosures.
- Corrected Underground bulk-order missions to require two Sealed Cases plus one Night Dust. Night Dust remains a sellable product.
- Added regression coverage and updated the in-game Library, release notes and Wiki asset registry.

## 1.2.55

- Added named business employment, passive income and working-stat XP, Energy-consuming shifts, stat-based promotions and employer-specific job-point buffs.
- Added the fictional underground buyer lead and player sale loop with inventory fulfillment, cash/XP/reputation rewards and heat.
- Added mission briefing previews, dedicated in-game help cards and distinct opportunity icons.
- Restored cash, XP, heat, stamina and time emoji resource indicators in mission and opportunity cards.
- Normalized page-level back controls and separated marketplace pagination from navigation.
- Updated seeded in-game Library documents and version-controlled Wiki pages.

## 1.2.53

- Registered all 483 supplied PNG assets across the seven uploaded directories, including all 60 tools, furniture and auto-parts assets.
- Corrected the stale toolbox request: `store_toolBox.png` exists and is registered.
- Corrected Newell Timber & Sawmill to use `store_sawmillUS.png`; `store_sawmill.png` is stack-of-logs artwork.
- Added Library seed documentation for the asset registry and Wiki publishing process.


## 1.2.70 — Machinery, production factories and save metadata

- Standardized machinery card artwork as full square images and added separate dedicated equipment detail and purchase pages.
- Classified cement factories, ironworks, oil plants, refineries, quarries and stone/debris crushers as production businesses rather than machinery.
- Added timed factory recipes for oil extraction, refining, quarrying, aggregate crushing, cement batches and fabricated steel.
- Added silent NGNCM save metadata recording cheat activation and the player level at activation without gameplay penalties.
- Scheduled monthly promotional generation at the next top-of-hour UTC boundary whenever the current month has no code, with a seven-day validity period and a service-worker cache refresh for offline players.
- Updated business descriptions and ensured new saves do not grant ownership of Neighborhood Corner Store.

## 1.2.69 — Business categories and save integrity

- Replaced the flat business portfolio list with vertically stacked category cards that open category-specific business listings; each listing opens its existing business profile.
- Grouped passive investment properties separately from operating businesses while retaining original business IDs, artwork, ownership and pricing.
- Added save structure/schema validation, previous-known-good save preservation, validated backup recovery, fail-closed protection for damaged or newer saves, and a reset tombstone to prevent stale IndexedDB restoration.
- Updated the existing Game Design Document addendum and canonical store-image request inventory. The three salvaged-metal pallets remain distinct catalog items with separate supplied images.

## 1.2.68 — Marketplace catalogue cards

All categorized item and weapon listings use vertically stacked linked cards that open dedicated item profiles. Machinery & Work Equipment follows the same standard; purchase actions remain on the profile and preserve work-equipment versus industrial-facility ownership rules.


## 1.2.72 — Visual accessibility and marketplace navigation

- Added adjustable interface font size, color-vision support profiles and a theme color picker that updates the two-color palette and card/panel surfaces.
- Rebuilt marketplace root and Items & Supplies categories as stacked linked cards with gameplay-effect summaries; added Cars, Trucks, Trailers, Machinery and Implements entry cards to Vehicles.
- Removed the redundant machinery purchase-review wording while preserving dedicated detail and purchase pages.
- Changed image integrity regression checks to compare tracked image bytes against the immutable Git blob baseline.
