# BUY THE BLOCK asset standard

## Authoritative formats

- Gameplay catalog artwork, item images, facility cards and scene backgrounds use genuine WebP image files.
- The `.webp` extension is not sufficient: validation checks the RIFF/WEBP file signature.
- Do not add flat SVG item illustrations, SVG scene artwork, data-URI substitutes or renamed files as replacements for raster artwork.
- Temporary emoji fallbacks are permitted only for the eight specifically unavailable new assets: Riverfront and Industrial growhouses, grow medium, strain seeds, nutrient kit, forestry clearing, wood logs and wood boards. They must remain isolated and be replaced when the corresponding verified WebP files are integrated.
- Existing baseline images are immutable source assets. Do not overwrite, crop, re-encode, resize or rename them as part of a feature change.

## Asset families

- Original catalog and interface imagery: preserve the exact baseline files and bytes.
- Marketplace source spritesheet: `assets/source/marketplace-items-spritesheet.png` is retained as supplied source material.
- Vehicle Studio environments: `assets/environments/garage.webp`, `showroom.webp`, `street.webp`, `industrial.webp` and `track.webp` remain dedicated to the vehicle renderer.
- Forestry: `assets/scenes/forestry-clearing.webp` is a separate landscape scene and must never be substituted with the garage image.
- Growhouse facilities, cultivars, cultivation inputs, logs and boards each have their own catalog WebP file.

## Runtime requirements

Catalog cards must render their actual `item.image` asset whenever one is available. The eight explicitly listed temporary exceptions use a visible, item-specific emoji fallback; no other catalog or interface artwork may silently fall back to text, emoji or a generic flat icon. Service-worker precache entries are generated from the workspace and must include every referenced local asset.

## Required checks

1. Verify all baseline image paths remain present and unchanged.
2. Verify every new catalog/scene asset is genuine WebP.
3. Verify every catalog image reference resolves to a file.
4. Verify no newly introduced SVG catalog or scene artwork remains.
5. Verify forestry and Vehicle Studio use different, correct scene assets.
6. Verify the service-worker precache contains every required image.
7. Run browser smoke tests and inspect actual rendered cards and backgrounds.
