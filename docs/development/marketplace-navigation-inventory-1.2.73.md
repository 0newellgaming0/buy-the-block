# Marketplace Navigation and Inventory — 1.2.73

## Scope

Correct the marketplace navigation and player inventory presentation without changing the production-factory classification or replacing original artwork.

## Navigation model

- Marketplace root: stacked category navigation only.
- Items & Supplies: stacked subcategory navigation only; item cards appear in the dedicated items catalog.
- Vehicles: Cars, Trucks and Trailers are navigation destinations. Vehicle and trailer listings are outside the category landing page.
- Machinery & Work Equipment: stacked navigation to separate Machinery and Implements catalogs.
- Machinery catalog cards use square artwork cards and open the dedicated item profile.

## Player inventory

Owned player vehicles render in Inventory & Equipment. Marketplace contains available-to-purchase listings only; it does not duplicate the player's owned vehicle list.

## Machinery profile and purchase behavior

The dedicated machinery item profile is both the view and purchase page. It displays the asset artwork, role, ownership, price, level requirement and the correct purchase action. Player machinery is acquired into the player's machinery inventory. Facility machinery remains assigned to an eligible owned industrial business. The obsolete intermediate purchase-review page and handlers are removed.

## Business classification

Cement factories, oil plants, refineries, stone crushers, debris crushers, quarries and other production facilities remain production businesses. They are not categorized as machinery or implements.

## Artwork preservation

Navigation cards use existing matching catalog and `store_` images. No source asset was replaced, renamed or regenerated. The added regression test verifies the navigation artwork mapping and the separation between category pages and listing pages.

## Validation

The release workflow passed content validation, the complete Node test suite, deterministic simulation, browser smoke testing, Pages build, workspace build and packaged standalone Chromium verification. The GitHub Pages release and complete development workspace archive were successfully generated.


## In-game Player Wiki

Updated the in-game player Wiki in the same release. The guides `wiki/guides/item-market.html`, `wiki/guides/inventory.html` and `wiki/guides/vehicles.html` now document the navigation-only category pages, separate catalogs, owned-vehicle placement, direct machinery view-and-purchase profile and production-factory boundary. The regression suite checks these guide statements and their 1.2.73 version labels. No separate public Wiki was created.
