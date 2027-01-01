# @buy-the-block/underground-market

Independent npm workspace entrypoint for the canonical Buy the Block **underground market** system.

- Source of truth: `src/systems/underground-market.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/underground-market` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.
