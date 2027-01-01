# @buy-the-block/inventory

Independent npm workspace entrypoint for the canonical Buy the Block **inventory** system.

- Source of truth: `src/systems/inventory.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/inventory` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
