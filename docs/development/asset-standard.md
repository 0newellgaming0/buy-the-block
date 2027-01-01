# BUY THE BLOCK asset standard

## Authoritative formats

- Existing baseline catalog artwork and Vehicle Studio environment backgrounds use their verified WebP files. The Vehicle Studio renderer must continue to use the dedicated WebP backgrounds, never substitute uploaded PNG props or vector artwork into that screen.
- User-supplied asset packs are preserved in their original file formats and bytes. The supplied neighborhood, forestry, industrial, property and road-vehicle source packs contain PNG artwork; keep those exact PNG files for their corresponding in-world props and asset catalog entries. Do not silently convert, replace, rename or discard them.
- The system interface icon atlas is the original 4×4 WebP at `assets/system/system-icons.webp`. Player-profile directory entries and dedicated profile detail headers render their assigned artwork from this atlas; do not print internal icon keys as visible text.
- Do not add SVG item illustrations, SVG scene artwork, data-URI substitutes or renamed files as replacements for raster artwork.
- Existing baseline images are immutable source assets. Do not overwrite, crop, re-encode, resize or rename them as part of a feature change.

## Asset families

- Original catalog and interface imagery: preserve exact baseline files and bytes.
- Marketplace source spritesheet: `assets/source/marketplace-items-spritesheet.png` is retained as supplied source material.
- Vehicle Studio environments: `assets/environments/garage.webp`, `showroom.webp`, `street.webp`, `industrial.webp` and `track.webp` remain dedicated to the vehicle renderer.
- Uploaded source packs: use the actual matching PNG asset for its corresponding world prop, vehicle listing, home addition, facility or production location.
- Forestry: compose the five timber-stand previews from the supplied forestry source assets; machinery is owned work equipment and not decorative installable inventory.
- Growhouse facilities, cultivars and cultivation inputs retain their verified dedicated catalog artwork.

## Runtime requirements

Catalog cards must render their actual `item.image` asset whenever one is available. Missing or failed images must be surfaced by regression tests; only the explicitly documented legacy exceptions may use their item-specific fallback. Profile and shared interface icons must render the WebP system atlas. Service-worker precache entries are generated from the workspace and must include every referenced local asset.

## Required checks

1. Verify all baseline image paths remain present and unchanged.
2. Verify new baseline catalog and Vehicle Studio background assets are genuine WebP; verify supplied source-pack PNGs are preserved byte-for-byte.
3. Verify every catalog image reference resolves to a file.
4. Verify no SVG files or active SVG asset references remain.
5. Verify forestry and Vehicle Studio use different, correct scene assets.
6. Verify the service-worker precache contains every required image.
7. Run browser smoke tests and inspect actual rendered cards and backgrounds.
