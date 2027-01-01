# @buy-the-block/character-bonuses

Independent npm workspace entrypoint for the canonical Buy the Block **character bonuses** system.

- Source of truth: `src/systems/character-bonuses.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/character-bonuses` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
