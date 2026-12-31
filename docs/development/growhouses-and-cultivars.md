# Growhouses and Cultivars

## Gameplay purpose

Growhouses are a fictional in-game cultivation and production system, separate from research labs. The system is an abstract timed game mechanic; its catalogued inputs and outputs are game inventory items.

## Facilities

| Facility | Unlock level | Purchase price | Batch capacity | Active artwork |
|---|---:|---:|---:|---|
| Pine Ridge Grow House | 6 | $18,500 | 180 | `assets/catalog/growhouse-pine-ridge.webp` |
| Riverfront Grow House | 10 | $42,000 | 360 | `assets/catalog/growhouse-riverfront.svg` |
| Industrial Grow House | 14 | $78,000 | 600 | `assets/catalog/growhouse-industrial.svg` |

Each owned facility persists its `facility: "growhouse"` classification. Legacy owned-facility records are normalized from the catalog when underground-market state is initialized.

## Cultivar outputs and recipes

| Cultivar | Unlock level | Batch output | Inputs | Duration | Active artwork |
|---|---:|---:|---|---:|---|
| Pine Kush | 7 | 8 | 1 seed, 2 grow medium, 1 nutrient kit | 15 min | `assets/catalog/cultivar-pine-kush.webp` |
| River Haze | 9 | 7 | 1 seed, 3 grow medium, 2 nutrient kits | 20 min | `assets/catalog/cultivar-river-haze.webp` |
| Midnight OG | 12 | 6 | 2 seeds, 3 grow medium, 2 nutrient kits | 30 min | `assets/catalog/cultivar-midnight-og.webp` |
| Citrus Diesel | 15 | 5 | 2 seeds, 4 grow medium, 3 nutrient kits | 40 min | `assets/catalog/cultivar-citrus-diesel.webp` |

All four outputs are fictional trade goods. Their individual local artwork is used in street-market listings, owned inventory and completed production output presentation.

## Production inputs and forestry materials

| Item | Marketplace price | Unlock level | Active artwork |
|---|---:|---:|---|
| Grow medium supply | $34 | 6 | `assets/catalog/grow-medium.svg` |
| Cultivar seed packet | $42 | 6 | `assets/catalog/strain-seeds.svg` |
| Growhouse supply kit | $38 | 6 | `assets/catalog/nutrient-kit.svg` |
| Harvested timber logs | $9 | 1 | `assets/catalog/wood-logs.svg` |
| Finished timber boards | $19 | 2 | `assets/catalog/wood-boards.svg` |

These items already have local artwork. Their catalog entries must reference those files instead of replacing them with emoji. The shared `catalogIcon()` renderer supplies consistent tile sizing, fitting and loading behavior. SVG catalog artwork is checked for embedded text by the asset regression suite.

## Facility compatibility

- A research lab can start recipes whose facility type is `lab` (including older recipes with no explicit facility field).
- A growhouse can start only recipes whose facility type is `growhouse`.
- The production system rejects cross-facility recipe attempts before consuming any inputs.
- Each facility can have one active batch at a time.
- Completed batches add the recipe output to inventory, stacking with an existing output item type.

## Visual presentation and preserved source art

Facility, cultivar and material definitions carry explicit local image paths. The interface renders them through the shared `catalogIcon()` function, which creates the same `.catalog-icon-wrap` and `.catalog-item-image` elements used by other catalog assets.

The generic artwork files `assets/catalog/cultivar-strain.svg` and `assets/catalog/growhouse.svg` remain in the repository for compatibility. Dedicated images provide the active facility and cultivar presentation. Existing SVG artwork is retained; it is not replaced with text labels, emoji, or newly invented placeholder images.

## Source of truth and tests

- Catalogs and recipes: `src/content/catalogs/underground-market.js`.
- Marketplace material definitions: `src/content/catalogs/manifest-expansions.js`.
- Shared item catalog: `src/content/catalogs/rpg.js`.
- Facility ownership, save migration and batch compatibility: `src/systems/underground-market.js`.
- Facility, market, owned-facility and output rendering: `src/app.js`.
- Artwork: `assets/catalog/`.
- Regression coverage: `tests/forestry-growhouse-gang-visuals.test.js` and `tests/icon-regression.test.js`.

Run `npm run validate:content`, `npm test`, `npm run build:pages`, `npm run build:workspace` and `npm run test:browser` after changing growhouse definitions, recipes, images or production behavior.
