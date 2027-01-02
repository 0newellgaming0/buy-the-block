# Development Documentation

This directory contains implementation-level design notes and the development workflow.

- [Branch and delivery workflow](branch-and-delivery-workflow.md) — required branch isolation, validation gates and delivery artifacts.
- [Employment, Underground and Mission Engagement](employment-underground-mission-engagement-1.2.55.md) — business careers, passive income and stat XP, buyer sales, mission briefings and navigation.
- [Player Wiki source](../wiki/Home.md) — version-controlled player documentation and publishing workflow.
- [Forestry and Lumber](forestry-and-lumber.md) — harvesting, progression, automated mills, lumber yield and crafting integration.
- [Uploaded asset gameplay mapping](uploaded-asset-gameplay-mapping.md) — source artwork roles, registry paths and gameplay routing.
- [System and Section Artwork](system-and-section-artwork.md) — separation of navigation glyphs, compact system icons and large original section artwork.
- [System Image Assets](system-image-assets.md) — original system artwork inventory and asset preservation rules.
- [Asset Standard](asset-standard.md) — local artwork conventions and verification.
- [Gameplay Intelligence](gameplay-intelligence.md) — simulation and gameplay intelligence architecture.
- [Bus Token Specialty Store](bus-token-specialty-store.md) — specialty store implementation.
- [Workflow Testing](workflow-testing.md) — automated validation and release workflow.

The top-level [Development README](../../DEVELOPMENT_README.md) explains the complete workspace, local build commands and the no-developer-merge rule. The [Game Design Document](../GAME_DESIGN_DOCUMENT.md) describes the overall product and gameplay systems.

## Business directory and save protection

- Business directory implementation: src/app.js. The directory is a two-level stack: category cards open category-specific business listing cards; each listing opens the existing business profile.
- Save validation and recovery: src/core/persistence.js. Save state transitions and fail-closed behavior: src/core/game.js.
- Regression coverage: tests/save-integrity.test.js and tests/marketplace-card-consistency.test.js.
- Artwork request inventory: docs/development/STORE_IMAGE_REQUEST_LIST_1.2.51.md. This remains the canonical list; do not create another versioned copy.

## 1.2.70 implementation references

- `../GAME_DESIGN_DOCUMENT.md` — machinery detail/purchase structure, large-scale factory recipes, NGNCM save metadata and monthly promotion schedule.
- `STORE_IMAGE_REQUEST_LIST_1.2.51.md` — current factory artwork mappings and the seven new industrial production goods requiring dedicated imagery only if no matching supplied product asset exists.
- `../wiki/Version-History.md` — player-facing release record for the same implementation.

The monthly promotional-code workflow runs the existing PWA builder with a forced cache refresh whenever the monthly catalog changes, so offline clients receive the active code after deployment.
