# @buy-the-block/gameplay-intelligence

Independent npm workspace entrypoint for the canonical Buy the Block **gameplay intelligence** system.

- Source of truth: `src/systems/gameplay-intelligence.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/gameplay-intelligence` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
