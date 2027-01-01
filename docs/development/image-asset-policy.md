# Image and icon asset audit — BUY THE BLOCK 1.2.63

## Policy

Every raster image retained in the repository must have a width and height of at least **256 × 256 pixels**. Multi-representation icon containers are checked representation-by-representation: every ICO/ICNS representation must also meet the minimum. SVG artwork is not permitted in this game asset set.

Small interface icons use semantic emoji glyphs instead of tiny raster atlases. Larger visual assets use the supplied `store_<filename>` PNG artwork or existing qualifying catalog/environment artwork.

## Complete inventory result

The complete image audit enumerated every image file in the repository's `assets/` tree and inspected image dimensions, including embedded ICO and ICNS representations before those containers were removed.

| Result | Count |
|---|---:|
| Retained raster images | 570 |
| PNG | 445 |
| WebP | 125 |
| Unknown dimensions | 0 |
| Images below 256 × 256 | 0 |
| SVG files | 0 |

The smallest retained raster dimensions are **256 × 256**. The retained set includes the original supplied store-image directories, 512 × 512 catalog/item/progression artwork, 1280 × 720 environment backgrounds and the 256/512 brand icons.

## Removed assets and replacements

Twenty-two undersized assets were removed:

- Five 192 × 192 cultivar/growhouse thumbnails. Their catalog entries now render semantic emoji fallbacks (`🌿` for cultivar goods and `🏡` for the Pine Ridge growhouse).
- Eight small standalone branding PNG variants (16, 24, 32, 48, 64, 128, 180 and 192 pixels).
- The multi-resolution ICO container, which included representations from 16 × 16 through 256 × 256.
- Six Linux hicolor icons below 256 × 256.
- The macOS ICNS container, which included 16, 32, 64 and 128 pixel representations alongside larger ones.
- The 64 × 64 system sprite atlas. System, navigation and Player Profile icons now render semantic emoji glyphs; CSS no longer references the removed atlas.

The browser favicon, Apple touch icon and PWA manifest now use the approved 256 × 256 and 512 × 512 PNG artwork. The PWA precache was regenerated and its cache generation rotated so clients discard deleted image paths.

## Verification

Run `npm run audit:images` to enumerate all image files, inspect dimensions and write `docs/development/image-asset-audit.json`. The command fails if an image format cannot be dimension-audited or if any embedded representation is below 256 × 256.

The documentation/asset-audit workflow runs this check and uploads the full image inventory and the complete source image set for review. `npm run verify` runs the image policy check before content validation, tests, simulation and packaging.
