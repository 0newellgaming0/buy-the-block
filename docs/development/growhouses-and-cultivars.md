# Growhouses and Cultivars

## Gameplay purpose

Growhouses are a requested, fictional in-game cultivation and production system. They are a separate facility type from research labs. The system is an abstract timed game mechanic; its catalogued inputs and outputs are game inventory items.

## Facilities

| Facility | Unlock level | Purchase price | Batch capacity | Artwork |
|---|---:|---:|---:|---|
| Pine Ridge Grow House | 6 | $18,500 | 180 | `assets/catalog/growhouse-pine-ridge.svg` |
| Riverfront Grow House | 10 | $42,000 | 360 | `assets/catalog/growhouse-riverfront.svg` |
| Industrial Grow House | 14 | $78,000 | 600 | `assets/catalog/growhouse-industrial.svg` |

Each owned facility persists its `facility: "growhouse"` classification. Legacy owned-facility records are normalized from the catalog when the underground-market state is initialized.

## Cultivar outputs and recipes

| Cultivar | Unlock level | Batch output | Inputs | Duration | Artwork |
|---|---:|---:|---|---:|---|
| Pine Kush | 7 | 8 | 1 seed, 2 grow medium, 1 nutrient kit | 15 min | `assets/catalog/cultivar-pine-kush.svg` |
| River Haze | 9 | 7 | 1 seed, 3 grow medium, 2 nutrient kits | 20 min | `assets/catalog/cultivar-river-haze.svg` |
| Midnight OG | 12 | 6 | 2 seeds, 3 grow medium, 2 nutrient kits | 30 min | `assets/catalog/cultivar-midnight-og.svg` |
| Citrus Diesel | 15 | 5 | 2 seeds, 4 grow medium, 3 nutrient kits | 40 min | `assets/catalog/cultivar-citrus-diesel.svg` |

All four outputs are fictional trade goods. Their individual artwork is used in the street-market listings, owned inventory and completed production output presentation.

## Production inputs

| Item | Marketplace price | Unlock level | Artwork |
|---|---:|---:|---|
| Grow medium supply | $34 | 6 | `assets/catalog/grow-medium.svg` |
| Cultivar seed packet | $42 | 6 | `assets/catalog/strain-seeds.svg` |
| Growhouse supply kit | $38 | 6 | `assets/catalog/nutrient-kit.svg` |

These are material items in the Marketplace catalog. Their local images use the same 256 × 256 canvas, rounded dark-green `#18251b` background and illustrated center composition used by dedicated catalog assets such as `assets/catalog/wood-logs.svg`. No image embeds text.

## Facility compatibility

- A research lab can start recipes whose facility type is `lab` (including older recipes with no explicit facility field).
- A growhouse can start only recipes whose facility type is `growhouse`.
- The production system rejects cross-facility recipe attempts before consuming any inputs.
- Each facility can have one active batch at a time.
- Completed batches add the recipe output to inventory, stacking with an existing output item type.

## Visual presentation

All facility and cultivar definitions include an `image` path. The interface renders them through the shared `catalogIcon()` function, which creates the same `.catalog-icon-wrap` and `.catalog-item-image` elements used by other catalog assets. This keeps image sizing, object fitting, fallback handling and tile presentation consistent across Marketplace cards, facility cards, owned-facility cards and production outputs.

The original generic artwork files `assets/catalog/cultivar-strain.svg` and `assets/catalog/growhouse.svg` are also retained byte-for-byte for compatibility with existing references and saved/offline asset manifests. The dedicated images below provide the distinct facility and cultivar presentation.

Artwork files:

- Facilities: `growhouse-pine-ridge.svg`, `growhouse-riverfront.svg`, `growhouse-industrial.svg`.
- Cultivars: `cultivar-pine-kush.svg`, `cultivar-river-haze.svg`, `cultivar-midnight-og.svg`, `cultivar-citrus-diesel.svg`.
- Inputs: `grow-medium.svg`, `strain-seeds.svg`, `nutrient-kit.svg`.

## Source of truth and tests

- Catalogs and recipes: `src/content/catalogs/underground-market.js`.
- Marketplace material definitions: `src/content/catalogs/manifest-expansions.js`.
- Shared item catalog: `src/content/catalogs/rpg.js`.
- Facility ownership, save migration and batch compatibility: `src/systems/underground-market.js`.
- Facility, market, owned-facility and output rendering: `src/app.js`.
- Artwork: `assets/catalog/`.
- Regression coverage: `tests/forestry-growhouse-gang-visuals.test.js`.

Run `npm test`, `npm run validate:content`, `npm run build:pages`, `npm run build:workspace` and `npm run test:browser` after changing growhouse definitions, recipes, images or production behavior.
