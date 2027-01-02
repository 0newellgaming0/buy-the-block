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


## 1.2.78 Vehicle and equipment marketplace correction

- [x] Consolidate cars, trucks, motorcycles and bicycles into one vehicle catalog; remove the unused Trucks destination.
- [x] Standardize vehicle catalog listings as compact stacked cards using existing artwork and the existing vehicle-profile route.
- [x] Move trailers and cargo attachments to a dedicated stacked catalog; remove duplicate transport attachments from Machinery and Implements.
- [x] Preserve existing vehicle purchases, owned-vehicle inventory, trailer purchase and cargo-capacity behavior.
- [x] Add regression coverage for category routing, stacked-card presentation and trailer/machinery separation.
- [x] Complete content validation, full Node regression suite, 30-day deterministic simulation, browser/offline-shell smoke tests, Pages build, workspace build, standalone Chromium verification and developer workspace packaging (GitHub Actions run 53276917041).
- [x] Deploy GitHub Pages from main and confirm successful deployment (GitHub Actions run 53277310806; https://0newellgaming0.github.io/buy-the-block/).

## Satellite map implementation boundary

- [x] Keep one reusable map engine and three geographic configurations for Antelope Valley, Talladega and Transylvania.
- [x] Restrict overlays to generic fields, roads/access, building-location areas, open/wooded land and waterways/drainage; exclude real-world business listings and business-specific markers.
- [x] Route currently supported map actions through existing city-loot and racing systems.
- [ ] Implement an authoritative agricultural field ownership/access model and crop lifecycle by extending existing save, inventory, machinery, storage, market and progression systems; do not create a parallel farming simulation.