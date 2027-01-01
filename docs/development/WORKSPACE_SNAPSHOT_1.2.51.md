# BUY THE BLOCK 1.2.51 — Developer workspace snapshot

- Branch: `developer-workspace-1.2.51`
- Main baseline: `f6d344f60d822ae534668eb4879b4798972ac1f5` (merged BUY THE BLOCK 1.2.51 release)
- Application version: `1.2.51`
- Request PR: [#20 — Marketplace cards, specialty inventory and vehicle profiles](https://github.com/0newellgaming0/buy-the-block/pull/20)

## Workspace contents

This is the complete parallel development workspace based on the 1.2.51 main release. It includes the playable standalone browser application, all source modules and supplied assets, gameplay catalogs, tests, GitHub Pages deployment workflows, service-worker precache, release notes, development standards, GDD and development README.

The workspace branch is cumulative and parallel to `main`; it is not a release branch and must never be merged into `main`. The legacy `developer` and `developer-workspace-1.2.50` branches remain preserved.

## 1.2.51 marketplace changes

- Specialty & Limited Inventory is a dedicated Marketplace category.
- Inventory and specialty listings share the marketplace card structure with items, weapons and vehicles.
- Catalog artwork frames are square.
- Emoji-backed item artwork uses the temporary supplied `store_woodenCrate04.png` fallback.
- Packaging Supplies explicitly maps to `store_woodenCrate04.png`.
- Vehicle profile click navigation resolves the correct vehicle state and catalog.
- The full outstanding store-image request inventory is in [Store Image Request List](STORE_IMAGE_REQUEST_LIST_1.2.51.md).

## Validation commands

```sh
npm install --no-audit --no-fund
npm run validate:content
npm run build:pwa
npm test
npm run simulate -- --seed 20261231 --days 30
npm run build:pages
npm run build:workspace
npm run test:browser
BTB_BROWSER_ROOT=artifacts/workspace/standalone npm run test:browser
```

The 1.2.51 request branch passed all required content, gameplay, simulation, browser/offline, accessibility, security, performance, documentation, asset, deployment and project-integration checks before merge. The main release workflow publishes the Pages site and complete workspace artifact.
