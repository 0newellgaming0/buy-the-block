# Hustle First content integration — BUY THE BLOCK 1.2.3

The untouched original 0.1.1 source archive and extracted files are preserved under `docs/source-pack-original/`. The original raw catalog JSON files in `data/` remain available for provenance.

## Runtime catalogs

The game build imports the normalized gameplay records from `data/normalized/` for items, tasks, supplies and complications. Their original source IDs and source names are carried into the derived records. Because the original supply and complication streams were concatenated word fragments without explicit phrase boundaries, their groupings are editorial reconstructions; they are not claimed to be the original authors’ missing phrase boundaries.

| Runtime catalog | Records | Original source records mapped |
|---|---:|---:|
| Items / requests | 501 | 579 |
| Tasks | 343 | 517 |
| Supplies | 178 | 304 |
| Complications | 117 | 551 |

See `CATALOG_INDEX_NORMALIZED.csv` and `data/normalized/NORMALIZATION_PROVENANCE.json`. Run `npm run validate:mission-pack` to check source ID coverage and runtime catalog quality.

## Important separation of contracts

The original pack's `mission_templates.json` retains its canonical metadata template. BUY THE BLOCK's playable game continues to use its 19 category-specific mission briefing functions in `src/systems/missions.js`; the pack template does not collapse those formats. Delivery wording and `(s)` plural quantity formatting remain separate game rules.

The game uses the 1–5 minute duration values in `data/action_durations.json`, preserving the existing mission timer contract. The 0.1.1 source archive is retained unchanged for reference.
