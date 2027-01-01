# @buy-the-block/difficulty

Independent npm workspace entrypoint for the canonical Buy the Block **difficulty** system.

- Source of truth: `src/systems/difficulty.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/difficulty` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
