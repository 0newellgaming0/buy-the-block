# Uploaded Asset Registry

**Game version: 1.2.67**

The canonical registry is `src/content/catalogs/uploaded-assets.js`. It records exact supplied PNG paths and filenames. The eight tracked folders contain 619 source assets: road vehicles 170, property and housing 97, commercial property and business locations 95, industrial and construction 63, machinery 55, tools/furniture/auto parts 60, city and neighborhood props 49, and forestry/lumber 30.


The commercial-property directory includes eight additional storefront/building assets: 7-Eleven, Church's Chicken, General Store, commercial house, KFC, office building, sawmill and sawmill premises. These are routed as commercial investment properties with passive rental income; supported fixtures remain separate installable assets. The road-vehicle directory now contains 170 registered images, all connected to the purchasable vehicle catalog.

Registry inclusion is not the same as purchasable inventory inclusion: decorative props, machinery, products and complete business premises have different gameplay roles. All work machinery from the machinery, forestry-lumber and industrial-construction folders is grouped as ordinary Work equipment listings on Items Market → Machinery & Work Equipment; commercial sawmill buildings remain business premises, and the log-stack artwork remains a product/environment asset.

## Sawmill and log artwork

- `assets/forestry-lumber/store_sawmill.png` is a stack of logs and is classified as log-stack/product artwork; `assets/commercial-property-business-locations/store_sawmill.png` is a separate commercial premises image.
- `store_sawmillAS.png` and `store_sawmillUS.png` are sawmill building artwork variants.
- Newell Lumber Mill uses `assets/commercial-property-business-locations/store_carpentry.png` as its business-card artwork. The forestry `store_sawmillAS.png` and `store_sawmillUS.png` variants remain separate building assets.
- Board stacks, firewood stacks, storage props and log-handling equipment remain separate.

Run `npm run validate:content` and `npm test` to verify source files, counts, unique IDs, gameplay routing and the sawmill/log distinction and all eight asset-directory routes.
