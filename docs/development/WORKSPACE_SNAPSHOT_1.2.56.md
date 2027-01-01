# BUY THE BLOCK · Workspace Snapshot · 1.2.56

**Branch:** developer-workspace-1.2.56  
**Source baseline:** merged main commit 7ec7768cca50a8372adab37e18934e8c6583a7bc  
**Status:** cumulative development workspace; not a release branch.

## Included

- Complete application source, local assets, standalone browser app, styles, manifest and service worker.
- Full repository tests, browser smoke tests, content validators, deterministic simulation and build scripts.
- Development README and Game Design Document.
- Development standards, asset policies, workflow documentation, feature register, milestones and outstanding-work tracking.
- Versioned 1.2.56 documentation for categorized home amenities, furniture buffs, crafted workstations, greenhouse equipment, mission containers, racing-parts pallets and loot-cache visuals.

## 1.2.56 implementation

- Categorized home buildings into garages, utility huts and storage buildings.
- Curated home furniture and workstation fixtures; excluded non-installable inventory supplies.
- Added gathering/team-building, gang morale, meeting, study, intelligence, carpentry and vehicle/racing buffs.
- Required crafted carpentry and garage workbench stations before installation; gated furniture and woodcraft recipes on an installed carpentry station.
- Kept food preparation separate from crafting.
- Added reusable watering-can requirements to greenhouse batches.
- Added racing-parts pallet inventory and automotive production recipes.
- Added crate, barrel, bucket and caged-container mission supply requirements.
- Reserved locked-container artwork for random loot events.
- Synchronized package, README, release notes, footer and PWA cache to 1.2.56.

## Verification baseline

The request-specific implementation passed repository npm test, content validation, deterministic 30-day simulation, PWA build, Pages build, browser/offline-shell smoke tests, project integration, documentation/asset audit, content/asset integrity, economy/progression, accessibility, security, deployment-readiness and player-data-protection checks before merging PR #29.

## Build and package

Run from the repository root:

    npm install
    npm run validate:content
    npm run build:pwa
    npm test
    npm run simulate -- --seed 20261231 --days 30
    npm run build:pages
    npm run build:workspace
    npm run test:browser

The full source tree is the authoritative editable workspace. dist/ is the generated Pages deployment directory; artifacts/workspace/ is the packaged workspace output produced by the build script.
