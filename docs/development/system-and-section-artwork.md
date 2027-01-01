# System, location and section artwork

BUY THE BLOCK separates compact interface glyphs from large, source-backed artwork.

## Exact history and cause of the blurry profile artwork

The regression occurred inside version 1.2.42, on December 31, 2026:

1. **21:04:31 UTC — commit `285238d` (“Add WebP system image atlas and profile image persistence”).** This introduced `src/systems/image-profile.js`, the `profileImageIcon` renderer, and the first city-directory and city-subsystem profile glyphs. Its new `assets/system/system-icons.webp` was 256 × 256 pixels (blob SHA `13525f3bd0f8356cef2b0b4186b5859c29c95328`), giving each cell in its 4 × 4 atlas 64 × 64 pixels.
2. **21:19:14 UTC — commit `8b979b0` (“Finalize valid WebP atlas and profile-driven player portrait rendering”).** This replaced that 256 × 256 image with the older 64 × 64 WebP (blob SHA `8f15bfea291d753dbe8e7366d7f47bcdde962ae4`). The CSS still used `background-size:400% 400%`, so each atlas cell became only 16 × 16 pixels. Those cells were then enlarged into the player portrait, city-directory and subsystem slots. This is the exact low-resolution source and scaling cause of the blur.
3. **21:43:24 UTC — commit `6df4b9e` (“Render contact portraits and update WebP navigation regression”).** This extended the same profile-icon renderer to contact portraits in 42 × 42 pixel slots, further magnifying the 16 × 16 source cells.
4. **23:30:40 UTC — commit `62cb2a9` (version 1.2.42 artwork/release commit).** Its artwork documentation and icon regression test retained the 64 × 64 atlas as the expected source. The old documentation described it as 63 × 63; the WebP canvas header is 64 × 64, which still yields exactly 16 × 16 pixels per cell.

The first profile implementation was not the source of the blur: its 256 × 256 atlas had 64 × 64 pixel cells. The downgrade in `8b979b0` is the point where the low-resolution source was reintroduced. The subsequent removal of the atlas and emoji fallback did not provide real location or gang artwork; it only changed the fallback presentation.

## What the 1.2.42 implementation actually did

- City and subsystem directory entries were changed to render keys from the generic system atlas rather than dedicated location artwork.
- Neighborhood cards used generic atlas keys/fallbacks, not the supplied neighborhood/building source images.
- The player card was changed to a generic `player-portrait` atlas key.
- Contact cards were later changed to a generic `people-group` atlas key.
- Gang-spot cards did **not** receive gang artwork: their markup used a generic map glyph. Fighter profiles used role glyphs. The repository contains no dedicated individual gang-member portrait pack, so the old implementation never had authentic gang portraits to blur.

## Correct source-backed implementation

The canonical mappings live in `src/content/catalogs/location-artwork.js`.

- Newell Metro uses the supplied `assets/environments/street.webp` scene.
- Neighborhoods use their corresponding supplied PNG assets: residential home, farmers market, rail-yard warehouse, office building, riverfront home and warehouse logistics.
- Gang-spot cards use `assets/environments/underground.webp` as environmental artwork. It is not represented as an individual gang portrait.
- No dedicated player, contact or gang-member portrait pack exists in the current repository asset tree. Until matching portrait assets are supplied, the UI retains compact semantic glyphs instead of magnifying a tiny sprite or assigning unrelated art.

Scene backgrounds use `object-fit: cover`; transparent building PNGs use `object-fit: contain`. Every path is resolved against `document.baseURI` so the same image works on GitHub Pages project paths and local standalone builds.

## Section artwork

Section artwork remains a separate presentation layer. Use only verified, supplied raster artwork and approved compact glyph fallbacks. Do not add SVG artwork, SVG references, generated replacements or enlarged system-icon cells. Preserve the original marketplace source sheet and all supplied catalog images byte-for-byte.

## Regression requirements

- Every location artwork mapping must point to an existing exact repository file.
- Every neighborhood in the city directory must have an explicit source mapping.
- Gang-spot cards must use the supplied environment image, not a generic map icon.
- Player/contact/fighter identities must not be presented as portraits unless a matching supplied portrait image exists.
- No renderer may upscale the 16 × 16 cells from the downgraded atlas.
- Test both source paths and actual rendered markup; run browser smoke tests at desktop and mobile widths.
