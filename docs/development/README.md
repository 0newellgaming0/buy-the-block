# Development Documentation

This directory contains implementation-level design notes and the development workflow.

- [Branch and delivery workflow](branch-and-delivery-workflow.md) — required branch isolation, validation gates and delivery artifacts.
- [Employment, Underground and Mission Engagement](employment-underground-mission-engagement-1.2.55.md) — business careers, passive income and stat XP, buyer sales, mission briefings and navigation.
- [Player Wiki source](../wiki/Home.md) — version-controlled player documentation and publishing workflow.
- [Forestry and Lumber](forestry-and-lumber.md) — harvesting, progression, automated mills, lumber yield and crafting integration.
- [Uploaded asset gameplay mapping](uploaded-asset-gameplay-mapping.md) — source artwork roles, registry paths and gameplay routing.
- [System and Section Artwork](system-and-section-artwork.md) — separation of navigation glyphs, compact system icons and large original section artwork.
- [System Image Assets](system-image-assets.md) — original system artwork inventory and asset preservation rules.
- [Asset Standard](asset-standard.md) — local artwork conventions and verification.
- [Gameplay Intelligence](gameplay-intelligence.md) — simulation and gameplay intelligence architecture.
- [Bus Token Specialty Store](bus-token-specialty-store.md) — specialty store implementation.
- [Workflow Testing](workflow-testing.md) — automated validation and release workflow.
- [Marketplace Navigation and Inventory 1.2.73](marketplace-navigation-inventory-1.2.73.md) — navigation-only category pages, supplied artwork, owned vehicle placement and direct machinery purchase profiles.
- [Vehicle and Equipment Marketplace 1.2.78](vehicle-equipment-marketplace-1.2.78.md) — unified road-vehicle catalog, compact stacked listings, dedicated trailer catalog and the generic three-map geographic contract.
- [Satellite Map Engine Foundation](satellite-map-engine-foundation.md) — shared map workspace, geographic configurations, generic overlay boundaries, existing racing integration and map-area loot search.
- [Satellite Farming Lifecycle Research](satellite-farming-lifecycle-research.md) — regional crop evidence and recommended field/crop lifecycle architecture for Antelope Valley and Transylvania.
- [Workflow Testing](workflow-testing.md) — includes the Pages service-worker cache refresh requirement and regression check.

The top-level [Development README](../../DEVELOPMENT_README.md) explains the complete workspace, local build commands and the no-developer-merge rule. The [Game Design Document](../GAME_DESIGN_DOCUMENT.md) describes the overall product and gameplay systems.

## Business directory and save protection

- Business directory implementation: src/app.js. The directory is a two-level stack: category cards open category-specific business listing cards; each listing opens the existing business profile.
- Save validation and recovery: src/core/persistence.js. Save state transitions and fail-closed behavior: src/core/game.js.
- Regression coverage: tests/save-integrity.test.js and tests/marketplace-card-consistency.test.js.
- Artwork request inventory: docs/development/STORE_IMAGE_REQUEST_LIST_1.2.51.md. This remains the canonical list; do not create another versioned copy.

## 1.2.70 implementation references

- `../GAME_DESIGN_DOCUMENT.md` — machinery detail/purchase structure, large-scale factory recipes, NGNCM save metadata and monthly promotion schedule.
- `STORE_IMAGE_REQUEST_LIST_1.2.51.md` — current factory artwork mappings and the seven new industrial production goods requiring dedicated imagery only if no matching supplied product asset exists.
- `../wiki/Version-History.md` — player-facing release record for the same implementation.

The monthly promotional-code workflow runs the existing PWA builder with a forced cache refresh whenever the monthly catalog changes, so offline clients receive the active code after deployment.

## 1.2.71 implementation references

- City search and unique discovery: src/systems/world-progression.js, src/core/state.js; regression: tests/city-search-progression.test.js.
- Independent career slots and NGNCM save isolation: src/core/persistence.js, src/core/game.js, src/core/state.js; regression: tests/career-save-isolation.test.js.
- Neighborhood projects: src/systems/community.js, src/systems/neighborhood-improvements.js, src/systems/districts.js; regression: tests/neighborhood-improvements.test.js.
- Machinery/factory boundaries and production recipes: src/systems/machinery.js, src/systems/production.js, src/systems/businesses.js; regressions: tests/machinery-market-centralization.test.js, tests/machinery-timber-stand-pages.test.js, tests/city-business-coherence.test.js.
- Monthly promotions: .github/workflows/monthly-promo-code.yml, scripts/generate-monthly-promo.mjs; regression: tests/monthly-promotion-schedule.test.js.
- Artwork and icon integrity: docs/development/asset-integrity-baseline.json, tests/icon-asset-integrity.test.js, tests/qa/content-integrity.test.js.
- Satellite overview source images: assets/maps/satellite_overview01.png, satellite_overview02.png, satellite_overview05.png; viewer: index.html.
- Full FS25 savegame parsing remains a future integration until the actual Companion source and sample savegame are available. The existing JSON bridge does not transfer vehicle, implement or equipment state.

- Preserved user-provided 1.2.40 progression and mission reference documents: docs/development/reference/1.2.40/README.md. These remain traceable reference sources; current code and tests are authoritative.
- The 1.2.43 module-project archive is represented by the editable projects/modules workspace and validated by the developer-workspace module test.


## 1.2.72 accessibility and marketplace references

- Settings UI and defaults: `src/core/settings.js`, `src/app.js`; visual styles: `styles.css`.
- Stacked marketplace categories: `index.html`, `src/app.js`; regression coverage: `tests/accessibility-theme-marketplace.test.js`.
- Immutable original image verification: `docs/development/asset-integrity-baseline.json`, `tests/icon-asset-integrity.test.js`.
- The image test compares Git blob hashes to the reviewed baseline, not only file existence.

## 1.2.77 satellite overview cleanup

- The satellite overview page in `index.html` contains only the three preserved source maps (01, 02 and 05) with their full-size links. The added district activity and mission destination cards were removed; no new map-page cards or unverified map pins were introduced.
- The unused satellite directory renderer and invocation were removed from `src/app.js`.
- Regression coverage: `tests/satellite-map-gameplay.test.js` verifies all three source images remain linked and the removed directory-card hosts/renderer do not return.
- Main merge: PR [#89](https://github.com/0newellgaming0/buy-the-block/pull/89), commit `13d1e05603141b1435e5dfdf02037fe48b48031d`.


## Satellite map engine foundation

- Shared map engine and geographic configurations: `src/systems/satellite-map.js`; UI and controls: `index.html`, `styles.css`.
- Talladega circuit integration: `src/app.js`, `src/systems/racing.js`; regression: `tests/satellite-map-gameplay.test.js`.
- Original image preservation and viewer source references: `tests/qa/content-integrity.test.js`.
- Browser interaction coverage: `scripts/browser-smoke.mjs`.
- Map overlays are generic image-space geographic features only. No real businesses, business listings, commercial profiles, ownership claims or business-specific map markers.
- Generic building-area loot search is implemented through the existing loot/inventory/progression action; it uses the current district-weighted pool and records map/feature context. No map-specific reward table or parallel loot system exists.
- Regional farming research is documented. The general farming-field lifecycle and ownership/access model are not implemented; future work must extend the existing authoritative game architecture rather than create a parallel farming simulation.
- Main implementation: PR [#90](https://github.com/0newellgaming0/buy-the-block/pull/90), merge commit `f00eba963d9597158c8fe19fae438d41bdbd179b`.


## Pages cache refresh

- `package.json` `build:pages` runs `npm run build:pwa -- --force-cache-refresh` before `scripts/prepare-pages.mjs`.
- The force flag rotates the service-worker shell cache version even when the precache URL paths are unchanged but their contents have changed.
- Regression: `tests/pwa-cache-refresh.test.js`; implementation: `scripts/build-pwa.mjs`; main PR: [#94](https://github.com/0newellgaming0/buy-the-block/pull/94).
