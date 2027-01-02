# Vehicle and Equipment Marketplace — 1.2.78

## Scope

Correct the vehicle and equipment category hierarchy and presentation without changing vehicle definitions, profile customization, purchase eligibility, owned-vehicle inventory, trailer capacity behavior or original artwork.

## Vehicle catalog

- Cars, trucks, vans, motorcycles and bicycles share one vehicle catalog.
- Remove the redundant empty Trucks category and its filter.
- Render every available vehicle as a compact, vertically stacked linked card matching the established marketplace card pattern.
- Each card retains the existing source artwork, name, level requirement, price and vehicle performance summary, and opens the existing dedicated vehicle profile/customization view.
- Owned player vehicles remain in Inventory & Equipment.

## Trailer and cargo attachment catalog

- Trailers and cargo attachments have a dedicated catalog destination.
- Do not append trailer cards or trailer headings to the vehicle, machinery, implements or unrelated catalogs.
- Exclude transport trailers and cargo attachments from MACHINERY_ASSETS; source them from the uploaded asset registry into the existing TRAILER_CATALOG.
- Preserve original image paths and bytes, trailer purchase actions, owned trailer state and cargo-capacity behavior.

## Machinery and implements

- Machinery and Implements remain distinct catalog destinations.
- Production facilities remain businesses.
- Trailer assets are not duplicated as machinery or implements.

## Satellite map foundation

The map implementation continues to use one reusable engine and three geographic configurations:

| Map | Geographic emphasis |
|---|---|
| Antelope Valley | Irrigated fields, desert terrain, roads, generic development areas and water management |
| Talladega | Racing circuit, surrounding roads, generic facility areas, fields and wooded terrain |
| Transylvania | Agricultural fields, river and drainage features, rural roads and wooded terrain |

Map features remain generic geographic interaction areas: fields, roads/intersections/access routes, generic building-location areas, open land, wooded areas and waterways/drainage. There are no actual businesses, business names, commercial listings, profiles or business-specific markers. Building areas are not businesses; fields do not automatically represent farm businesses.

Map interactions extend existing gameplay systems only. The existing building-area search calls the city-loot system and Talladega circuit selection calls the existing racing system. Future field lifecycle, mission, exploration and transport interactions must reuse their authoritative systems and preserve save, inventory, resource and progression rules. The field ownership/access and crop lifecycle remain pending until an authoritative model is implemented; do not create a parallel farming simulation.

## Implementation and regression coverage

- src/app.js — vehicle and trailer catalog rendering and navigation.
- index.html — vehicle and trailer category destinations.
- src/content/catalogs/uploaded-assets.js — transport attachment exclusion from machinery.
- src/systems/vehicles.js — dedicated trailer catalog sourced from uploaded assets.
- tests/marketplace-navigation-inventory.test.js — category and destination routing.
- tests/marketplace-card-consistency.test.js — stacked vehicle card presentation.
- tests/machinery-market-trailer-catalog.test.js and tests/machinery-market-centralization.test.js — trailer/machinery classification boundaries.
- tests/satellite-map-gameplay.test.js — reusable map configurations and generic gameplay boundary.

## Validation status

Verified in GitHub Actions: content validation, the complete Node regression suite, 30-day deterministic simulation, browser/offline-shell smoke tests, Pages build, workspace build, packaged standalone Chromium verification and deployment all passed. Developer workspace verification also passed and the workspace/Pages ZIP packages were generated and integrity-checked. GitHub Pages deployment completed successfully at https://0newellgaming0.github.io/buy-the-block/.

The agricultural field ownership/access and crop lifecycle remains an explicit future integration task because the current repository does not yet provide an authoritative farming lifecycle; fields remain generic geographic overlays until that existing-system integration is available.