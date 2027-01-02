# Satellite Map Engine Foundation

## Scope

This implementation replaces the three static image cards with one reusable map workspace. It preserves the three original 2048 × 2048 PNG files and uses one rendering and interaction engine with three geographic configurations:

| Configuration | Source image | Geographic emphasis |
|---|---|---|
| Antelope Valley | `assets/maps/satellite_overview01.png` | Irrigated fields, desert/open terrain, road corridors and generic building areas |
| Talladega | `assets/maps/satellite_overview02.png` | Oval racing circuit as a road/track feature, access roads, generic facility areas, fields and wooded terrain |
| Transylvania | `assets/maps/satellite_overview05.png` | Agricultural fields, rural roads, river/drainage channels, generic building areas and wooded river margins |

## Engine behavior

- One map viewport and one SVG overlay renderer serve all three configurations.
- Map switching updates the source image, descriptive alt text, caption and full-size source link.
- Zoom controls and wheel zoom support 1×–4×; drag/pointer interaction pans the map; Reset restores the default view.
- Independent overlay toggles show or hide fields, roads/track, generic building areas, water/drainage and wooded areas.
- Generic map features are keyboard-selectable. Selection emits the `btb:satellite-map-select` custom event with map ID, feature ID, generic feature type and an optional existing-system interaction.
- Selecting the Talladega racing-circuit overlay opens the existing car-racing registration workspace. `Talladega Superspeedway` is registered in the existing `RACE_TRACKS` catalog and uses the existing vehicle eligibility, stamina/fuel, result and progression rules.
- Viewing or selecting a map feature does not mutate career state. Explicitly activating the building-area search button does mutate state through the existing loot action; selecting other feature types does not grant loot, spend resources or create missions.
- All overlays use normalized image-space geometry. The current shapes are visual interpretation aids traced from the supplied overview images, not surveyed parcel boundaries, georeferenced coordinates, property ownership claims or navigational routing data.

## Gameplay and data boundaries

The map contains only generic geographic feature classes: fields, roads/track, building areas, water/drainage and wooded areas. It does not contain real-world business names, business profiles, commercial listings or business-specific markers.

The map engine is presentation and interaction infrastructure. It does not introduce a second economy, loot system, mission director, farming simulation or racing simulator. Map searches reuse the current district's existing loot pool; no map-specific reward table is introduced. Whether feature-specific weighting is desirable remains a separate design decision. Future actions must call existing authoritative gameplay systems and preserve their save/progression/resource contracts. A selected map feature is not permission to infer a business, property owner, public access right, crop species or available loot.

The current repository contains a Forestry/timber-stand lifecycle and a separate racing career; the Talladega circuit uses that existing racing system. The repository does not yet contain a general agricultural field lifecycle or field-ownership model. Regional research and the recommended lifecycle are documented in `satellite-farming-lifecycle-research.md`; field interactions remain an integration gap until an authoritative game-system model exists and is approved.

## Validation

- `tests/satellite-map-gameplay.test.js` verifies the three configurations, original image paths, permitted generic feature classes, map controls and selection event contract.
- Existing source-image integrity checks continue to protect the original PNG bytes.
- Run the full developer workflow from `DEVELOPMENT_README.md` before merge or deployment. Browser verification must confirm map switching, layer toggles, zoom, pan, keyboard feature selection and responsive layout.
