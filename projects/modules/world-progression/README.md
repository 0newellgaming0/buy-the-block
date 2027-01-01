# @buy-the-block/world-progression

Independent npm workspace entrypoint for the canonical Buy the Block **world progression** system.

- Source of truth: `src/systems/world-progression.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/world-progression` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
