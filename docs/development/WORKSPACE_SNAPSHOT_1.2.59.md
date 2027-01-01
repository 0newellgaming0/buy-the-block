# BUY THE BLOCK · Complete Developer Workspace · 1.2.59

**Workspace branch:** `developer-workspace-1.2.59`  
**Implementation source:** `feature/salvaged-metal-help-icons-1.2.59`  
**Status:** complete editable development workspace, separate from the release/deployment branch.

## Complete workspace contents

- Complete editable repository source and original game image assets.
- Standalone HTML application and local runtime assets.
- Full GitHub Pages deployment payload.
- Development README, Game Design Document, player wiki and release notes.
- Complete automated tests, browser smoke tests, deterministic simulation and validation scripts.
- Asset registry, system artwork standards, project workflow documentation and development tracking.
- 1.2.59 salvage catalog, save migration, help disclosure and icon-integrity changes.

## 1.2.59 implementation

- Three separate salvaged-metal inventory materials: Sorted steel scrap pallet, Mixed-metal salvage pallet and Heavy metal offcuts pallet.
- Each salvage item has its own identity, name, attributes and one exact supplied image.
- Rail Yards and The Cut can recover the three materials independently.
- Metalwork, tool and furniture recipes consume the corresponding salvage items.
- Legacy generic scrap-metal inventory quantities are redistributed across the three new materials without losing total quantity.
- Authored Opportunities and Mission guides are moved into the shared collapsible Help & instructions disclosure.
- Navigation, page-section and system icon mappings are checked against a strict registry; missing icon IDs no longer silently render a city-map fallback.
- Randomized building icon artwork is checked for presence.

## Source and design references

- `docs/releases/v1.2.59.md`
- `docs/GAME_DESIGN_DOCUMENT.md`
- `DEVELOPMENT_README.md`
- `docs/development/README.md`
- `tests/page-help-icons.test.js`
- `tests/crafting.test.js`

## Validation and packaging

The workspace packaging workflow runs `npm run verify`, the browser/offline-shell smoke tests, and uploads the complete source, standalone app and GitHub Pages payload as one artifact. The generated `DELIVERY-MANIFEST.json` records the source commit, file counts and SHA-256 parity of the standalone and deployed HTML.


## 1.2.59 package validation

The versioned developer-workspace package workflow is enabled on the default branch and targets this branch. It validates the complete source, standalone app, PWA/Pages payload, browser smoke tests and artifact contents before publishing the workspace archive.

Package workflow trigger commit: source and documentation snapshot are synchronized with main 1.2.59.

The generated service-worker precache is synchronized with the main 1.2.59 release and includes the release notes.

Final source snapshot: location/building artwork and generated service-worker release-note precache are synchronized with main 1.2.59.

The Scope the Scene Horse Track card now uses the supplied track environment artwork; location artwork tests cover the final directory image set.
