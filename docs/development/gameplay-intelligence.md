# Gameplay Intelligence and Simulation

## Runtime boundary

The player-facing game remains offline-first. Runtime decisions are local, bounded and deterministic where a seed or clock is supplied. No gameplay request is sent to a remote model or service. CI simulations use fixtures and content catalogs; they never load or write a player's browser save.

## Implemented capabilities

- Seeded pseudo-random generator and controllable simulation clock in `src/core/determinism.js`.
- NPC finite-state transitions, bounded interaction memory and utility scoring in `src/systems/gameplay-intelligence.js`.
- Compatibility-preserving tactical counter output in `src/systems/npc-director.js`, plus richer optional `evaluateNpcTurn`.
- Mission-offer ranking that filters locked/completed content without replacing existing mission briefings.
- World-event proposals that select from existing community/economy pressure signals; proposals are reports, not automatic live-save changes.
- Deterministic business economy projections over the existing business catalog.

## Simulation

Run `npm run simulate -- --seed 20261231 --days 30`. The report is written to `artifacts/gameplay-simulation-report.json`. Repeating the same seed and inputs produces identical simulation data (the report timestamp is intentionally observational metadata).

The simulation models are diagnostic approximations, not authoritative in-game payouts. They are intended to expose relative trends, extreme inputs and regression candidates before a balance change is approved.

## Mission and content safeguards

Existing category-specific mission generation and briefing formats remain authoritative. The director only ranks already-generated offers. It does not invent mission text, rewrite catalog records, accept missions, or grant rewards.

Generated event and mission suggestions require review before they are promoted into editable content catalogs.

## NPC behavior

NPC state transitions are explicit and invalid transitions fail closed. Memory is capped, normalized, and limited to interaction type, outcome and timestamp. The existing relationship records can persist this summary under `relationships.people[id].aiMemory`; relationship points and existing history remain intact. The implementation does not retain full conversation transcripts or personal data.

## Economy guardrails

Economy simulations use existing business definitions and deterministic raid rolls. They do not mutate catalog definitions, player funds, owned businesses, or saved state. Results include acquisition cost, projected gross, net after acquisition, raids and ending condition.

## Extending the models

1. Add deterministic tests before changing scoring or transitions.
2. Use explicit inputs for time, randomness and state.
3. Preserve existing gameplay action handlers and save schema unless a migration is separately tested.
4. Add a fixed-seed scenario for every balance change.
5. Keep reports descriptive; do not automatically tune or publish content.
