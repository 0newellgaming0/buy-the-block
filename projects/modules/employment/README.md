# @buy-the-block/employment

Independent npm workspace entrypoint for the canonical Buy the Block **employment** system.

- Source of truth: `src/systems/employment.js`
- Public entrypoint: `src/index.js`
- Re-exports the existing runtime implementation; gameplay logic is not duplicated.
- Import through `@buy-the-block/employment` after installing the root npm workspaces.

The module is independently addressable while remaining coupled to the shared game runtime and data contracts.

## 1.2.55 employment loop

The canonical employment system now supports business-linked job artwork, named business positions (including Market Row Dairy and Newell Timber & Sawmill), passive income accrual, offline catch-up capped at 24 hours per accrual, passive Intelligence/Manual Labor/Endurance XP, stat-or-shift-based promotions, energy-consuming shifts, and three employer-specific job-point buffs per position. Public APIs include `accrueEmployment` and `employmentBuffs` in addition to hiring, shift, perk and resignation operations.
