# @buy-the-block/vehicle-preview-3d

Independent npm workspace entrypoint for the canonical Buy the Block **vehicle preview 3d** system.

- Source of truth: `src/systems/vehicle-preview-3d.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/vehicle-preview-3d` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
