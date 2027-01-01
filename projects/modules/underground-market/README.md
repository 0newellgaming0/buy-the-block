# @buy-the-block/underground-market

Independent npm workspace entrypoint for the canonical Buy the Block **underground market** system.

- Source of truth: `src/systems/underground-market.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/underground-market` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.

## 1.2.55 buyer and sale loop

The fictional underground market now exposes buyer lead generation, buyer-order acceptance, sale completion and cancellation. Buyers request a specific unlocked trade good and quantity, quote a time-limited total, and award cash, XP and reputation when the player has the required inventory. Completing a sale increases heat. The public APIs are `refreshUndergroundBuyers`, `acceptUndergroundBuyer`, `completeUndergroundSale` and `cancelUndergroundSale`.
