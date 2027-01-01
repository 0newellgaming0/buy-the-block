# Asset-to-Gameplay Integration Audit — 1.2.45

## Scope and evidence

This audit covers the 437 manually curated gameplay assets registered under `assets/` and the canonical registry in `src/content/catalogs/uploaded-assets.js`. The source archive review in `BUY_THE_BLOCK_IMAGE_REVIEW.md` covers a separate image archive of 1,375 PNG files. That archive's manifest/review is available, but the original ZIP bytes and image contact sheets are not currently accessible in this workspace; exact character, location and gang-image identity bindings therefore remain pending visual verification.

## Asset registry

| Source folder | Registered assets | Primary gameplay role |
|---|---:|---|
| city-neighborhood-props | 49 | District/world props, community recreation |
| commercial-property-business-locations | 86 | Business premises and non-business commercial fixtures |
| forestry-lumber | 30 | Forestry facilities, equipment, storage props and natural features |
| industrial-construction | 63 | Industrial facilities, machinery, utilities and construction materials |
| property-housing | 97 | Residential property listings and building variants |
| road-vehicles | 98 | Vehicle catalog and ownership |
| tools-furniture-auto-parts | 14 | Inventory equipment, materials and property/workshop fixtures |
| **Total** | **437** | |

## Corrected gameplay boundaries

- A commercial asset is not automatically a business. `BUSINESS_PREMISE_FILE` explicitly allowlists recognizable premises; remaining entries stay in `COMMERCIAL_PROP_ASSETS` as fixtures.
- Industrial business listings remain restricted to the facility allowlist in `INDUSTRIAL_BUSINESS_LISTINGS`.
- Stumps, broken trees and decorative trees are non-placeable natural features.
- Forestry barrels, boxes, crates and small wood deposits are storage props, not natural features or businesses.
- The forestry storage barrel is not a player inventory product and is not a crafting output.
- Forestry sawmills and firewood sheds are identified as facilities; forestry equipment remains site equipment.
- Construction bundles remain inventory materials and cannot be installed as fixed industrial equipment.
- Road-vehicle source art remains linked to vehicle catalog entries; equipment props are not promoted into road vehicles.

## Crafting and inventory

The existing crafting engine uses explicit `CRAFTABLE_OUTPUT_IDS`, recipe profiles and material validation. Recipes consume positive quantities of catalog materials and produce catalog outputs. The uploaded tools and furniture are only craftable where they have an explicit approved output ID. Decorative props such as barrels are excluded. Construction supply bundles remain purchasable materials rather than automatically becoming recipe outputs.

## Artwork policy

- Keep supplied PNG source files unchanged.
- Use their original raster paths; do not convert the supplied images to SVG sprites.
- Do not replace source art with tiny icons or resize source files as an asset-integration step.
- Keep existing independent WebP catalog artwork where it already matches the item.
- No claim is made here that every PNG has undergone a fresh visual inspection in this workspace; filename and registry validation cannot prove visual identity.

## SVG cleanup

The incorrectly introduced SVG catalog atlases and catalog icon SVGs were removed in the preceding asset cleanup. `assets/scenes/forestry-clearing.svg` is retained as scene artwork, not a catalog icon. Original raster PNG/WebP artwork is retained.

## Remaining verification

1. Run the full Node test and content-validation suites against the latest commit.
2. Inspect the 1,375-image source archive and its contact sheets directly to bind the character portraits, location images and gang lineups to exact game entities.
3. Perform visual comparison for ambiguous gameplay assets whose filenames alone cannot establish their pictured object.
4. Verify generated standalone and GitHub Pages payloads include the same corrected registry and assets.

## Change record

- `f44dce1`: separate business premises from commercial fixtures; distinguish forestry natural features, storage props and facilities.
- `505d62a`: correct filename-regex escaping for business-premise matching.
- `0af6754`: remove decorative forestry barrel from inventory products.
- `f0d92af`: remove decorative barrel from crafting output allowlist.
- `f68f319`, `eb35c0a`: remove stale SVG sprite/manifest assumptions from crafting regressions and correct the barrel assertion.
- `eee9773`: align uploaded-asset integration regression coverage with separated business and prop roles.
