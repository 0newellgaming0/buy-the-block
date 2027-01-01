# @buy-the-block/underground

Independent npm workspace entrypoint for the canonical Buy the Block **underground** system.

- Source of truth: `src/systems/underground.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/underground` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
