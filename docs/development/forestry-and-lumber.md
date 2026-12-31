# Forestry and Lumber

## Player navigation

Forestry is a dedicated gameplay subsystem. Players can open it from the primary navigation (**🌲 Forestry & Lumber**) or from **Hit the Block → Forestry & Lumber**. The primary tab, Hit the Block destination card, shared page-section icon catalog and dedicated workspace heading use the tree pictogram; the visible text label remains separate from the icon. Navigation toggles show a hamburger pictogram when collapsed and an × pictogram when expanded, while their accessible labels remain available to assistive technology.

## Timber stands

| Stand | Player level | Forestry rank | Logs per chop | Stamina |
|---|---:|---:|---:|---:|
| Pine Ridge | 1 | 1 | 1–2 | 2 |
| Hardwood Grove | 5 | 2 | 2–3 | 3 |
| Old Growth Basin | 10 | 3 | 2–4 | 4 |
| Cedar Highlands | 15 | 4 | 3–4 | 5 |

A chop is rejected if the player does not meet the level or forestry-rank requirement, lacks stamina, or has insufficient carrying capacity. Successful chops add logs to inventory and award 10 forestry XP per log plus 2 player XP per chop. Every fifth chopping session increases the manual-labor attribute by one.

## Forestry progression

Forestry XP advances at a threshold of `current level × 50`. Each forestry level grants one forestry skill point. Rank is derived from level, with a maximum of ten ranks; each three-level band advances the rank. The current rank and rank name are shown in the forestry workspace.

## Lumber milling

The lumber mill consumes one `wood-logs` item per recipe and creates both `wood-planks` and `wood-boards`. Softwood and hardwood recipes each produce 5–10 combined pieces; the premium recipe produces 6–10 combined pieces. Milling checks player level, forestry rank, log quantity and carrying capacity before changing inventory. Successful milling awards 3 player XP per log.

## Crafting integration

Refined planks and boards are the lumber inputs for supported furniture, camping and tool recipes. Raw logs are the milling input; they are not treated as a substitute for finished lumber in those recipes.

## Source of truth and validation

- Catalog: `src/content/catalogs/forestry.js`
- Gameplay rules: `src/systems/forestry.js`
- Screen and navigation: `index.html`, `src/app.js`
- Materials and artwork references: `src/content/catalogs/manifest-expansions.js`, `assets/catalog/wood-logs.svg`, `assets/catalog/wood-boards.svg`, and the item sprite atlas. Logs, planks and boards must remain visually distinguishable; boards have their own dedicated artwork.
- Regression tests: `tests/forestry-growhouse-gang-visuals.test.js`

Run `npm test`, `npm run validate:content`, and `npm run test:browser` after changing forestry rules, content, navigation or visual assets.
