# Outstanding work

- Configure `BTB_PROJECTS_TOKEN`, run Project Bootstrap, and set `BTB_PROJECT_NUMBER` to activate live GitHub Projects mutations.
- Review and configure the recommended Project views in the GitHub Project UI.
- Keep feature register statuses at `not-assessed` until each feature has direct evidence.


## 1.2.73 Marketplace navigation and inventory correction

- [x] Separate marketplace navigation surfaces from item and equipment listing destinations.
- [x] Move owned player vehicles into Inventory & Equipment.
- [x] Use existing supplied artwork for stacked marketplace cards.
- [x] Separate machinery and implements catalog routes.
- [x] Remove the redundant machinery purchase-review transition; the dedicated machinery profile owns the purchase action.
- [x] Run full test, content, deterministic simulation, browser and packaging verification; deployment completed.


## 1.2.77 Satellite overview maps

- [x] Preserve all three supplied Newell Metro satellite overview images.
- [x] Add full-size viewing links and connect the overview to the existing district exploration directory.
- [x] Document source-image resolution and the restriction against fabricated landmark coordinates.
- [x] Update the player README, application/package version, visible footer and Game Design Document.


## Satellite map engine foundation

- [x] Replace the three static image cards with one reusable satellite-map workspace.
- [x] Configure Antelope Valley (01), Talladega (02) and Transylvania (05) against the preserved source images.
- [x] Add generic fields, roads/track, building areas, water/drainage and wooded-area overlays with independent visibility controls.
- [x] Add map switching, zoom, pan, keyboard feature selection and browser regression coverage.
- [x] Connect Talladega circuit selection to the existing racing registration workspace and track catalog.
- [x] Preserve original satellite image assets and exclude actual businesses, business listings and business-specific markers.
- [x] Add generic building-area search through existing `searchCityLoot`, preserving its stamina, district-weighted reward, inventory, cash and XP logic; record map/feature context in exploration statistics.
- [ ] Decide whether map-specific loot weighting is needed; if so, extend the existing loot pool with evidence-based generic feature weights rather than creating a parallel reward system.
- [x] Research regional agriculture and document a stage-based farming lifecycle recommendation for Antelope Valley and Transylvania (`satellite-farming-lifecycle-research.md`).
- [ ] Approve and implement the authoritative agricultural field ownership/access model and crop lifecycle, integrating with existing save, inventory, machinery, storage, market and progression systems; do not create a parallel farming simulation.

- [x] Force a service-worker cache refresh on every Pages build so changed same-path JavaScript/CSS assets are not stranded behind an unchanged precache URL list (PR #94).
