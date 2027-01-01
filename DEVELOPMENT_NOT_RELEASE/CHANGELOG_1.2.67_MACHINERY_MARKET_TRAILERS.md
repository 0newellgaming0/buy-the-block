# BUY THE BLOCK — Machinery Marketplace and Trailer Catalog Correction

**Workspace baseline:** 1.2.66  
**Correction branch:** `fix/machinery-market-trailers-1.2.67`  
**Merged pull request:** #53

## Corrections

- The Machinery & Work Equipment marketplace now renders its registered catalog when the player opens the category.
- The main application render refreshes machinery cards so ownership and purchase states remain current.
- Industrial trailer artwork, including the Steel Drop-Deck, is registered with the machinery marketplace asset set.
- Trailer listings are generated from the uploaded trailer assets rather than hard-coding a single Steel Drop-Deck option.
- Each trailer retains its source image and has its own price, progression level and cargo capacity.

## Included trailer families

Fuel/gas, semi, tractor, cargo/tank, utility, water, car-hauling and steel drop-deck trailers are listed as ordinary options in the Vehicles marketplace.

## Regression coverage

`tests/machinery-market-trailer-catalog.test.js` verifies:
- machinery marketplace population on category entry and normal state refresh;
- image-backed machinery cards sourced from the uploaded asset registry;
- all uploaded trailer assets have matching catalog entries;
- the Steel Drop-Deck is one option among the complete trailer catalog.
