# BUY THE BLOCK · Complete Developer Workspace · 1.2.57

**Workspace branch:** `developer-workspace-1.2.57`  
**Implementation source:** `feature/business-investments-lab-missions-1.2.57`  
**Main baseline:** `7ec7768cca50a8372adab37e18934e8c6583a7bc`  
**Status:** complete editable development workspace; separate from the release/deployment branch.

## Complete workspace contents

- Full standalone browser application and complete source tree.
- Original game image assets, source asset registry and contextual image mapping.
- PWA manifest, service worker, offline shell and GitHub Pages build/deployment directory.
- All gameplay, progression, business, mission, property, economy, inventory and production systems.
- Complete automated test suite, browser smoke tests, deterministic simulation and validation scripts.
- Development-specific README, Game Design Document, documentation index, feature register and outstanding-work tracking.
- Versioned 1.2.57 commercial investment, fixture eligibility, buyer-lead persistence, help-card structure and lab-product mission documentation.

## 1.2.57 implementation

- Commercial property candidates are separately identified as passive rental-income investments and continue to use the existing hourly business-income accrual system.
- Arcade machines, ATMs and food pantries are the curated installable commercial fixture catalog.
- Fixture installation is validated against the actual owned business and rejected for Company01 shells, banks, pharmacies, four-bay garages and other investment properties.
- Bank and Hospital cards use `store_bank.png` and `store_pharmacy.png`; Markets & commerce Scope the Scene cards use contextual storefront/facility art from their correct asset directories.
- Buyer leads, accepted buyer sale and completed-sale state survive normalization.
- Underground guide is nested in the standard collapsible Help & instructions disclosure.
- Four street-network activities require and consume different lab products.
- All 19 progression mission contexts require lab products and consume them when the mission is accepted.

## Source and design references

- `docs/COMMERCIAL_INVESTMENT_FIXTURES_AND_LAB_MISSIONS_1.2.57.md`
- `docs/releases/v1.2.57.md`
- `docs/GAME_DESIGN_DOCUMENT.md`
- `DEVELOPMENT_README.md`
- `docs/development/README.md`

## Validation

The request branch passed:
- `npm run build:pwa`
- `npm run validate:content`
- `npm test`
- `npm run simulate -- --seed 20261231 --days 30`
- `npm run build:pages`
- `npm run test:browser`
- Project integration contract and workflow tests
- Pull Request QA
- Documentation and asset audit
- Performance and long-run stability
- Security, dependency, accessibility, player-data-protection and deployment-readiness checks

## Rebuild the editable and deployment artifacts

From the repository root:

```sh
npm install
npm run verify
npm run build:workspace
npm run build:pages
```

The repository source is authoritative. The generated `artifacts/workspace/` package contains the complete development workspace; `dist/` is the GitHub Pages deployment payload.
