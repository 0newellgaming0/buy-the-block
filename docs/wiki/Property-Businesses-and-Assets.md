# Property, Businesses and Assets

**Game version: 1.2.66**

Property and business definitions are maintained in content catalogs and implemented through property and business systems. Complete business premises, fixtures, residential properties and industrial facilities have distinct roles.

Use exact uploaded building artwork for a building listing. Do not assign a product/prop image to a business merely because its filename contains a related word. Newell Lumber Mill uses `assets/commercial-property-business-locations/store_carpentry.png` as its business-card artwork. The Home Wood Planer uses `assets/forestry-lumber/store_tableSaw_PREFAB.png` on the Home Upgrades page. `assets/forestry-lumber/store_sawmill.png` is stack-of-logs product artwork; the separate `assets/commercial-property-business-locations/store_sawmill.png` and `store_sawmillPlaceable.png` are commercial premises assets.

All eight supplied asset folders are registered in `src/content/catalogs/uploaded-assets.js`. The eight additional storefront/building assets (7-Eleven, Church's Chicken, General Store, commercial house, KFC, office building and two sawmill premises) are commercial investment properties with passive rental income. Supported fixtures such as ATMs, arcade games and food pantries remain separate assets installed at owned business locations; they are not themselves commercial premises. Decorative fixtures remain world assets unless they have a defined inventory or business function. The registry does not rename, replace or synthesize source artwork.
