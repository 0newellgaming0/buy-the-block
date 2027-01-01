# Property, Businesses and Assets

**Game version: 1.2.53**

Property and business definitions are maintained in content catalogs and implemented through property and business systems. Complete business premises, fixtures, residential properties and industrial facilities have distinct roles.

Use exact uploaded building artwork for a building listing. Do not assign a product/prop image to a business merely because its filename contains a related word. Newell Timber & Sawmill uses `assets/forestry-lumber/store_sawmillUS.png`; `store_sawmill.png` is the stack-of-logs artwork.

All seven supplied asset folders are registered in `src/content/catalogs/uploaded-assets.js`. Decorative fixtures remain world assets unless they have a defined inventory or business function. The registry does not rename, replace or synthesize source artwork.
