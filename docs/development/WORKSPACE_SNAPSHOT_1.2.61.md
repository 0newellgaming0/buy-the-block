# BUY THE BLOCK · Complete Developer Workspace · 1.2.61

**Workspace branch:** `developer-workspace-1.2.61`  
**Implementation source:** `main` after merge of PR #46  
**Status:** complete editable development workspace, separate from the release/deployment branch.

## Complete workspace contents

- Complete editable repository source and original game image assets.
- Standalone HTML application and local runtime assets.
- Full GitHub Pages deployment payload.
- Development README, Game Design Document, player wiki and versioned release notes.
- Complete automated tests, browser smoke tests, deterministic simulation and validation scripts.
- Asset registry, system artwork standards, project workflow documentation and development tracking.

## 1.2.61 implementation

- Removed version-by-version changelog notes from the opening portion of the README.
- Preserved the product introduction, launch link, onboarding instructions and player documentation ahead of release history.
- Consolidated all 12 release entries from 1.2.61 through 1.2.43 under a dedicated Changelog section.
- Wrapped the overall version history and each individual entry in collapsed-by-default disclosure elements.
- Preserved historical note wording and links.
- Synchronized package and lockfile version, browser title, footer release link, PWA description and service-worker cache to 1.2.61.
- Added regression coverage in `tests/readme-changelog.test.js`.

## Source and design references

- `README.md`
- `docs/releases/v1.2.61.md`
- `docs/GAME_DESIGN_DOCUMENT.md`
- `DEVELOPMENT_README.md`
- `docs/development/README.md`
- `tests/readme-changelog.test.js`

## Validation and packaging

The workspace packaging workflow runs the complete verification suite and browser/offline-shell smoke tests, then uploads the complete source, standalone app and GitHub Pages payload as a versioned artifact. The generated delivery manifest records the source commit, file counts and SHA-256 parity of the standalone and deployed HTML.

The package workflow is triggered by pushes to `developer-workspace-1.2.61` using the version-derived workflow on `main`. It produces `BUY_THE_BLOCK_1.2.61_DEVELOPMENT_WORKSPACE`. The developer workspace is a cumulative parallel branch and must never be merged into `main`.

## Previous cumulative workspace

- [1.2.60 workspace snapshot](WORKSPACE_SNAPSHOT_1.2.60.md) — prior crafting, forestry and Lumber Mill integration baseline.
