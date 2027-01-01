# BUY THE BLOCK 1.2.50 — Developer workspace snapshot

- Branch: `developer-workspace-1.2.50`
- Base: `main` at `72de9b903219e70df5a7a3f8a897428ec4c49968`
- Application version: `1.2.50`
- Release fix: profile/location artwork correction from the 1.2.42 low-resolution atlas regression.
- Main release: PR #17 image implementation and PR #18 version/PWA alignment are merged.

## Workspace contents

This branch is a complete source workspace based on current `main`, with the development README and GDD restored from the preserved legacy developer workspace and updated to match the 1.2.50 implementation.

It includes the standalone browser application, all source modules, original supplied assets, gameplay catalogs, tests, GitHub Pages deployment workflows, service-worker precache, release notes, development standards and the GDD.

## Artwork regression record

The exact source downgrade is documented in [System and Section Artwork](system-and-section-artwork.md). Commit `285238d` introduced the 256 × 256 atlas; commit `8b979b0` replaced it with the 64 × 64 atlas, reducing each 4 × 4 cell to 16 × 16 pixels while retaining CSS scaling into larger slots. The current implementation uses supplied full-size location/building/environment images and compact glyphs where no portrait source exists.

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

The GitHub Actions main release workflow builds the Pages payload and complete development-workspace archive. This developer branch remains a separate cumulative workspace and is never merged into `main`.
