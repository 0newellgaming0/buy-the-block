# Workflow and Release Testing

## Branch policy

`main` is the authoritative integrated game and release source. Do not split the runtime into parallel app implementations or continue stale branches as competing sources of truth. Feature branches and pull requests are used only when a change genuinely needs isolated review; only verified commits on `main` can publish.

## Workflows

| Workflow | Trigger | Purpose |
|---|---|---|
| Gameplay CI | Push, pull request, manual | Content validation, Node regression tests, deterministic simulation, Chromium smoke test |
| Nightly Gameplay Simulation | Daily schedule, manual | Reproducible NPC, mission selection, world event and business economy scenarios |
| Content and Balance Validation | Content changes, manual | Catalog checks and same-seed report comparison |
| Approved GitHub Pages Release | Automatically after successful Gameplay CI on `main`; manual dispatch on `main` remains available | Re-verify the exact tested commit, build and publish `dist/`, and upload the complete development workspace artifact |

All test workflows use read-only repository permissions. Only the release workflow requests Pages write and OIDC permissions, and it is restricted to the default branch.

## Local commands

```sh
npm install
npm run validate:content
npm test
npm run simulate -- --seed 20261231 --days 30
npm run test:browser
npm run verify
npm run build:pages
npm run build:workspace
```

The browser smoke test starts a temporary local HTTP server and checks the real app shell in Chromium. It is not a substitute for manual Safari/iOS acceptance testing.

## Release safeguards

- No deployment from pull requests or feature branches.
- A successful Gameplay CI run on `main` automatically starts the release workflow; failed or non-main runs cannot deploy.
- The release checks out the exact SHA tested by Gameplay CI and re-runs content, gameplay, deterministic simulation, Chromium and Pages-build checks.
- The complete workspace artifact includes editable source and development documents, a standalone HTML entry point with local dependencies, and the exact `github-pages/` payload. It is retained for 30 days.
- Simulation reports and complete workspace artifacts are retained for review.
- Simulation does not touch browser saves or player data.
- Workflow concurrency prevents overlapping deploy jobs.

## Interface icon integrity

Navigation and subsystem cards use pictograms in icon-only slots; visible labels remain separate text content. Do not place words such as `MENU`, `CLOSE`, `TASKS`, `WOOD`, `STORE`, or `HOME` in icon containers. Icon-only controls must keep an accessible `aria-label` that describes the action. The forestry destination uses the tree pictogram in the primary navigation, city directory card, and dedicated forestry workspace. Regression coverage lives in `tests/forestry-growhouse-gang-visuals.test.js`.


## Inventory stacking and lumber processing regression checks

- Inventory capacity is the number of distinct item IDs with a positive quantity; stack quantity does not consume additional slots.
- Buying another unit of an already-owned item remains valid when all unique-item slots are occupied; acquiring a new item type does not.
- Chopping any unlocked timber stand costs exactly 1 stamina.
- The commercial lumber mill processes one stored log every 10 minutes; the current-home wood planer processes one log every 30 minutes.
- Lumber output scales from 3 planks + 2 boards at Forestry rank 1 to 12 planks + 11 boards at rank 10.
- Automated processing pauses safely if the resulting new material types would exceed inventory capacity.
- Verify existing save normalization and equipment loadouts continue to preserve stacked item quantities.


## Pages service-worker cache refresh

- `npm run build:pages` must invoke `npm run build:pwa -- --force-cache-refresh` before preparing the Pages artifact.
- Do not rely only on precache path changes to rotate the service-worker cache. Existing files can change contents without changing their URL paths.
- Verify the generated `sw.js` shell cache version advances when `build:pages` runs, including when only existing same-path assets changed.
- Regression test: `tests/pwa-cache-refresh.test.js`.
