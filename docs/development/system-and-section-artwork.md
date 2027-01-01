# System, location and section artwork

BUY THE BLOCK separates compact interface glyphs from large, source-backed artwork.

## Root cause of the blurry profile artwork

The December 31, 2026 image-profile implementation introduced `assets/system/system-icons.webp` as a 4 × 4 icon atlas. The complete source was only 63 × 63 pixels, leaving roughly 16 × 16 pixels per cell. The CSS enlarged those cells for directory and profile UI (including 42-pixel community portrait slots and 1.7rem directory icons). That is the source of the soft, blurry appearance: the renderer magnified tiny icon cells instead of using the original large supplied images.

The atlas was not suitable for location, neighborhood, gang, character or other large profile imagery. It was subsequently removed from the main runtime; it must not be restored or enlarged. The later emoji CSS fallback did not repair the underlying profile-artwork design. The profile renderer now uses real supplied scene/building artwork for location and gang-spot cards and compact glyphs only where no supplied person/gang portrait exists.

## Location and gang scenes

The canonical mappings live in `src/content/catalogs/location-artwork.js`.

- Newell Metro uses the supplied `assets/environments/street.webp` scene.
- Neighborhoods use their corresponding supplied PNG assets (residential, farmers market, warehouse, office, riverfront home and warehouse logistics).
- Gang-spot cards use the supplied `assets/environments/underground.webp` scene as environmental artwork. It is not represented as an individual gang portrait.
- No dedicated player, contact or gang-member portrait pack exists in the current repository asset tree. Until supplied portrait assets are present, the UI retains compact semantic glyphs instead of magnifying a tiny sprite or assigning unrelated art.

Scene backgrounds use `object-fit: cover`; transparent building PNGs use `object-fit: contain`. Every path is resolved against `document.baseURI` so the same image works on GitHub Pages project paths and local standalone builds.

## Section artwork

Section artwork remains a separate presentation layer. Use only verified, supplied raster artwork and approved compact glyph fallbacks. Do not add SVG artwork, SVG references, generated replacements or enlarged system-icon cells. Preserve the original marketplace source sheet and all supplied catalog images byte-for-byte.

## Regression requirements

- Every location artwork mapping must point to an existing exact repository file.
- Every neighborhood in the city directory must have an explicit source mapping.
- Gang-spot cards must use the supplied environment image, not a generic map icon.
- Player/contact/fighter identities must not be presented as portraits unless a matching supplied portrait image exists.
- No renderer may upscale the removed 16 × 16 system atlas cells into large image slots.
- Test both source paths and actual rendered markup; run browser smoke tests at desktop and mobile widths.
