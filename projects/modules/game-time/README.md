# @buy-the-block/game-time

Independent npm workspace entrypoint for the canonical Buy the Block **game time** system.

- Source of truth: `src/systems/game-time.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/game-time` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
