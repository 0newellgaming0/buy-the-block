# Branch and Delivery Workflow

This workflow applies to every BUY THE BLOCK development request.

## 1. Request-specific implementation branch

- Start from the current `main` head.
- Create a new branch named for the specific request.
- Keep implementation changes limited to the request and necessary regression fixes.
- Preserve existing game systems, assets and behavior outside the approved scope.

## 2. Implementation validation

Run and inspect:

```sh
npm run validate:content
npm test
npm run simulate -- --seed 20261231 --days 30
npm run build:pages
npm run build:workspace
npm run test:browser
BTB_BROWSER_ROOT=artifacts/workspace/standalone npm run test:browser
```

Do not claim a test, build, visual check or deployment succeeded unless the corresponding result is available.

## 3. Parallel developer workspace

After request-branch implementation checks pass, advance the dedicated `developer-workspace-1.2.51` branch with the complete workspace. It must include the current application source, local assets, standalone build, complete Pages payload/build process, GDD, development README, feature documentation and regression tests.

The `developer-workspace-1.2.51` branch exists alongside `main` and is the cumulative development workspace snapshot. The legacy `developer` branch is preserved separately because its history diverged from current `main`. Neither workspace branch is a release candidate to merge wholesale into `main`.

## 4. Developer-branch quality gate

Run content validation, the complete test suite (including documentation tests), deterministic simulation, PWA and Pages builds, workspace packaging, source browser smoke tests and standalone-package browser smoke tests.

Documentation tests must verify that referenced source files, test files, artwork and local documentation links exist. Feature documentation must agree with the source catalogs and production rules.

If a defect or documentation gap is found, update the request-specific branch and developer workspace, then rerun the affected checks and full regression suite.

## 5. Merge policy

Only the request-specific branch is merged into `main`, and only after both implementation and developer-workspace quality gates pass. The `developer-workspace-1.2.51` branch is never merged into `main`. It continues as the separate, cumulative source and documentation workspace.
