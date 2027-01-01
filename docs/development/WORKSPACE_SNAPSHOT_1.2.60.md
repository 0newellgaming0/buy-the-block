# BUY THE BLOCK · Complete Developer Workspace · 1.2.60

**Workspace branch:** `developer-workspace-1.2.60`  
**Implementation source:** `feature/crafting-forestry-catalog-pages-1.2.60`  
**Status:** complete editable development workspace, separate from the release/deployment branch.

## Complete workspace contents

- Complete editable repository source and original game image assets.
- Standalone HTML application and local runtime assets.
- Full GitHub Pages deployment payload.
- Development README, Game Design Document, player wiki and versioned release notes.
- Complete automated tests, browser smoke tests, deterministic simulation and validation scripts.
- Asset registry, system artwork standards, project workflow documentation and development tracking.

## 1.2.60 implementation

- Crafting category cards are vertically stacked linked cards; each opens a dedicated category page.
- Every available recipe has a separate stacked card and dedicated recipe page with output artwork, station, level requirement, ingredient quantities and the existing craft action.
- Forestry is divided into separate Machinery and Assets directories with individual item detail pages.
- Newell Lumber Mill is a purchasable business through the displayed business level and acquisition price. Purchase does not require an obsolete forestry-machinery rank. Business acquisition activates the existing commercial lumber-processing line and preserves passive business income.
- Commercial sawmills are no longer purchasable as forestry work equipment.
- Home Wood Planer remains in Home Upgrades under Woodworking & carpentry and retains its residential lumber-processing behavior.
- Existing supplied artwork is preserved; no source image assets are replaced or regenerated.

## Source and design references

- `docs/releases/v1.2.60.md`
- `docs/BUY_THE_BLOCK_1.2.60_CRAFTING_FORESTRY_CATALOG_PAGES.md`
- `docs/GAME_DESIGN_DOCUMENT.md`
- `DEVELOPMENT_README.md`
- `docs/development/README.md`
- `tests/crafting.test.js`
- `tests/uploaded-assets-integration.test.js`

## Validation and packaging

The workspace packaging workflow runs `npm run verify`, browser/offline-shell smoke tests, and uploads the complete source, standalone app and GitHub Pages payload as one versioned artifact. The generated `DELIVERY-MANIFEST.json` records the source commit, file counts and SHA-256 parity of the standalone and deployed HTML.

The package workflow is triggered by pushes to `developer-workspace-1.2.60` using the version-derived workflow on `main`. It runs the complete verification and browser smoke-test suite, then uploads `BUY_THE_BLOCK_1.2.60_DEVELOPMENT_WORKSPACE`. The developer workspace is a cumulative parallel branch and must never be merged into `main`.
