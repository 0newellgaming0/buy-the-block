# Supplied store image catalog and gameplay integration

The user-supplied `imagesicons.zip` contains 1,375 distinct PNG store assets. These are game content references, not a replacement icon theme. Preserve the original files and filenames. The importer copies them into `assets/source/store-catalog/` and writes a generated runtime catalog at `src/content/catalogs/store-assets.generated.js`.

## Import

Run from the repository root:

```sh
npm run import:store-assets -- /path/to/imagesicons.zip
```

The importer reads ZIP central-directory entries, supports stored and DEFLATE PNG members, verifies each member's CRC32 and byte length, preserves each PNG, and records a SHA-256 fingerprint. It rejects malformed ZIP entries and unsupported compression rather than silently skipping broken images.

## Gameplay mapping

- Residential buildings and homes are added to `HOUSING_CATALOG`, so they use the existing property purchase, ownership, occupancy, upgrades and rental systems.
- Commercial buildings and production sites are added to `BUSINESS_LISTINGS`, so they use existing business purchase, operating cost, efficiency and income systems.
- Vehicles are added to the canonical `VEHICLES` catalog and use the existing vehicle ownership, active vehicle, maintenance and fuel systems.
- Products, furnishings and equipment are added to `ITEMS` and use existing marketplace, inventory, stacking and equipment systems. Implement attachments are classified as equipment rather than being incorrectly sold as complete vehicles.
- Remaining world props stay in the generated asset index for later district/building interaction work. They are not silently discarded or misrepresented as inventory products.

Generated entries preserve source filename, image path, category, identity and checksum. New catalog imports should extend the canonical systems rather than create a parallel asset-only UI.

## Balance and content review

The importer provides conservative starter catalog values where the image filename alone does not contain game balance data. Those defaults are intentionally visible in the generated records and should be refined as each product, home, business, vehicle or implement receives its full gameplay loop. Do not treat visual presence as a reason to omit the corresponding entity. Do not invent manufacturer specifications from an image filename.
