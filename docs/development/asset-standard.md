# BUY THE BLOCK asset standard

## Source asset rules

- Preserve user-supplied PNG and WebP files byte-for-byte. Do not crop, resize, re-encode, rename, replace or silently substitute supplied artwork.
- Use the exact source asset that matches the catalog item, property, vehicle, environment or world prop being represented. Similar-looking assets are not interchangeable.
- Do not add SVG artwork or SVG references. Do not create replacement artwork, generated illustrations, or generic stand-ins for supplied assets.
- Compact interface glyphs are not profile artwork. Never enlarge a tiny icon or sprite cell to fill a profile, location, gang or catalog image area.
- The former `assets/system/system-icons.webp` atlas was only 63 × 63 pixels across a 4 × 4 grid (about 16 × 16 pixels per cell). It is not an acceptable source for large images and must not be restored or enlarged for profile artwork.
- The supplied 512 × 512 PNG world assets and 1280 × 720 environment WebP files are suitable for their corresponding large image placements when rendered without destructive resampling.

## Location and gang scene artwork

The current directory scene mappings are centralized in `src/content/catalogs/location-artwork.js`:

- Newell Metro overview: `assets/environments/street.webp`.
- Neighborhood cards use their corresponding supplied residential, market, industrial, office, riverfront and warehouse PNGs.
- Gang-spot cards use `assets/environments/underground.webp` as a location scene, not as a gang portrait or a replacement gang identity image.
- The supplied repository currently contains no dedicated person or gang portrait image set. Do not pretend that a generic icon or environment image is an individual portrait. Keep compact role/person glyphs until real supplied portrait assets are available.

## Runtime requirements

- Catalog cards render their actual `item.image` when present.
- Location and gang scene artwork must resolve through `resolveAssetPath`, retain its original file, and use the correct `object-fit` mode: `cover` for scene backgrounds and `contain` for transparent building/prop PNGs.
- Missing image paths must fail regression tests. Do not hide missing images behind unrelated emoji or generic artwork.
- GitHub Pages paths must work from the deployed project base path.
- Keep the original business distinctions: `store_smallGroceryStore.png` and `store_convenStore.png` represent different assets and must never be swapped.

## Required checks

1. Verify every referenced image exists in the repository.
2. Verify original source files are unchanged.
3. Verify no active SVG references or files remain.
4. Verify large image placements never use the former 16-pixel atlas cells.
5. Verify location, neighborhood and gang scene mappings against their exact source files.
6. Run image audit, unit/regression tests, browser rendering checks and deployment validation.
