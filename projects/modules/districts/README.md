# @buy-the-block/districts

Independent npm workspace entrypoint for the canonical Buy the Block **districts** system.

- Source of truth: `src/systems/districts.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/districts` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
