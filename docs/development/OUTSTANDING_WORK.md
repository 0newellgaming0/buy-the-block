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
- [ ] Define and implement map-aware loot interactions by extending the existing loot/inventory/progression system; do not create a parallel reward system.
- [ ] Research and design a general agricultural field lifecycle and ownership model before enabling field actions; integrate it with existing game systems and avoid a separate farming simulation.
