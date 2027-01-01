# @buy-the-block/underground

Independent npm workspace entrypoint for the canonical Buy the Block **underground** system.

- Source of truth: `src/systems/underground.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/underground` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.

## 1.2.55 player progression loop

The underground screen now connects tier-gated activities with the separate buyer-sale loop. Players source fictional trade goods from the Street Market, find buyer leads, accept one order at a time, fulfill it from inventory and balance the cash/XP/reputation rewards against added heat. The UI includes an in-game guide explaining this loop.
