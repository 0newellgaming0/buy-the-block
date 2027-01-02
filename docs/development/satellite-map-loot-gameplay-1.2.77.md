# Satellite Map, Loot and City Gameplay Expansion — 1.2.77

## Research and source review

- The current city viewer contains three preserved source images: `satellite_overview01.png`, `satellite_overview02.png`, and `satellite_overview05.png`.
- The repository copies are PNG images at 2048 × 2048. Their existing bytes and the 762-image integrity baseline are preserved. They are not upscaled to simulate 4096 × 4096 originals.
- The images do not contain a repository-maintained georeferencing transform, coordinate metadata, or verified landmark-to-pixel anchors. The implementation therefore does not fabricate marker coordinates.
- MapLibre's documented model separates data sources from style layers and supports raster imagery sources with bounds and attribution. Its performance guidance recommends limiting unnecessary feature density and using zoom-aware detail. These are useful future options if verified geographic coordinates and an appropriate offline tile strategy are added; no remote map library or tile service is introduced in this pass.
- USGS National Map imagery is public domain with a requested agency acknowledgement, but it is not substituted for the supplied fictional Newell Metro source maps.

## Implemented gameplay connection

- The satellite overview page now includes a live district activity directory beneath the three source maps.
- The directory uses the existing six-district catalog and live career state. It reports unlock state, current district, unique district-cache discovery, and mission leads from the authoritative `district`, `location`, and `locationId` fields.
- Travel, ordinary district search, and unique-cache discovery use the existing action registry and existing energy, stamina, economy, loot and progression systems.
- Mission offers can be accepted from their recorded destination-area card when no other mission is active. Active missions are identified separately.
- The directory is a district-level interaction surface, not a claim that a particular pixel or visible building has been verified as a landmark.
- The new `getCityExplorationOverview` projection is read-only. It does not write to saves, generate missions, grant rewards or change progression.

## Loot and progression safeguards

- Unique cache progress continues to be recorded in `player.statistics.exploration.uniqueLocations` and `uniqueDiscoveries`, so it remains career/save-specific.
- Locked districts cannot be searched by passing their IDs directly to the city loot action.
- The existing four-stamina city-search cost and existing district cache rewards remain authoritative. Ordinary city loot can also prioritize missing supplies required by currently offered missions, helping players prepare before accepting an assignment.
- No new loot is granted merely by opening the map or viewing a district card.

## Future verified landmark mapping

A future landmark overlay must be populated only after the original map source or a verified georeferencing pass identifies the landmark. Each anchor should record the source map ID, normalized image coordinate, landmark/location ID, district, evidence/provenance and supported interactions. Mission destinations must continue to use their existing mission location records; loot and property/business interactions must remain separate, explicit gameplay records. No map pin should be inferred from a venue name alone.

## Regression coverage

- `tests/satellite-map-gameplay.test.js` checks district unlocks, unique discovery status, mission destination association, read-only behavior and locked-district action gating.
- `tests/city-search-progression.test.js` protects stamina costs, discovery statistics and locked-district search rejection.
- Existing image-integrity and satellite-viewer tests continue to protect the three source image paths and original image bytes.
