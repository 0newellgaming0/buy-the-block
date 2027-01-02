# Marketplace Direct-Entry Recovery — 1.2.74

## Defect

Marketplace could appear completely inaccessible after navigating into a nested marketplace category and then opening Marketplace through a separate subsystem shortcut. The primary navigation handler reset the directory, but the delegated `data-open-tab` handler only switched panels. The previous nested category remained active and the root directory stayed hidden.

## Source correction

The `data-open-tab="marketplace"` handler now resets Marketplace to its directory state before activating the Marketplace panel. The existing primary-tab handler also retains its Marketplace reset behavior when that route is invoked.

## Regression coverage

- Node test verifies the direct shortcut handler resets Marketplace state and that catalog back links restore their declared parent category.
- Chromium browser smoke test opens Marketplace through the actual Crafting shortcut.
- Chromium test navigates through Items, Vehicles, Machinery and the dedicated Machinery catalog, checking category and back-navigation visibility.
- Chromium test leaves Marketplace in a nested state, switches to Crafting, and returns through the Crafting Marketplace shortcut. It asserts the root directory is visible and stale category pages are hidden.
- The complete developer-workspace validation must finish successfully before the request branch is merged.

## Scope protection

This correction changes only Marketplace entry-state restoration and regression coverage. It does not replace assets, alter catalog data, change purchase actions, reclassify production factories, or move owned vehicles out of Inventory & Equipment.

Catalog back links also preserve their parent category: item catalog → Items & supplies, vehicle catalog → Vehicles, and machinery/implements catalogs → Machinery & work equipment. Node and Chromium regression checks cover these routes.
