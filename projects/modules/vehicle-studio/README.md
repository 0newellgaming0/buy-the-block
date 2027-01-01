# @buy-the-block/vehicle-studio

Independent npm workspace entrypoint for the canonical Buy the Block **vehicle studio** system.

- Source of truth: `src/systems/vehicle-studio.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/vehicle-studio` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
