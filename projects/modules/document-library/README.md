# @buy-the-block/document-library

Independent npm workspace entrypoint for the canonical Buy the Block **document library** system.

- Source of truth: `src/systems/document-library.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/document-library` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
