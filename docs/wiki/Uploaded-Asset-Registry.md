# Uploaded Asset Registry

**Game version: 1.2.66**

The canonical registry is `src/content/catalogs/uploaded-assets.js`. It records exact supplied PNG paths and filenames. The eight tracked folders contain 539 source assets: road vehicles 98, property and housing 97, commercial property and business locations 87, industrial and construction 63, machinery 55, tools/furniture/auto parts 60, city and neighborhood props 49, and forestry/lumber 30.

Registry inclusion is not the same as purchasable inventory inclusion: decorative props, machinery, products and complete business premises have different gameplay roles. Forestry and industrial work machinery is grouped on Items Market → Machinery & Work Equipment; commercial sawmill buildings remain business premises, and the log-stack artwork remains a product/environment asset.

## Sawmill and log artwork

- `store_sawmill.png` is a stack of logs and is classified as log-stack/product artwork.
- `store_sawmillAS.png` and `store_sawmillUS.png` are sawmill building artwork variants.
- Newell Lumber Mill uses `assets/commercial-property-business-locations/store_carpentry.png` as its business-card artwork. The forestry `store_sawmillAS.png` and `store_sawmillUS.png` variants remain separate building assets.
- Board stacks, firewood stacks, storage props and log-handling equipment remain separate.

Run `npm run validate:content` and `npm test` to verify source files, counts, unique IDs, gameplay routing and the sawmill/log distinction and all eight asset-directory routes.
