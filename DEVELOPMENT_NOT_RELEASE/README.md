# BUY THE BLOCK 1.2.67 — DEVELOPMENT_NOT_RELEASE

This branch is the dedicated, editable development workspace for BUY THE BLOCK 1.2.67. It is **not** a release branch and must not be treated as a substitute for the verified production deployment.

## Workspace authority

- Branch: `developer-workspace-1.2.67`
- Source baseline: merged `main` version 1.2.67
- Canonical application entry: `index.html`
- Editable application source: `src/`
- Original gameplay artwork: `assets/`
- System catalogs and logic: `src/content/` and `src/systems/`
- Tests and validation: `tests/` and `scripts/`
- Design and development documentation: `docs/`
- Player-facing Wiki: `wiki/` and `docs/wiki/`

## Development contents

This workspace preserves the complete repository source, original assets, tests, documentation, build scripts, GitHub workflows and deployment configuration. The [Game Design Document](../docs/GAME_DESIGN_DOCUMENT.md) describes the implemented gameplay pillars and links to the authoritative system documents.

The 1.2.67 work includes:
- stacked, categorized Home Upgrades navigation and the supplied Home Wood Planer image;
- Newell Lumber Mill business/employment artwork using `store_carpentry.png`;
- Machinery & Work Equipment marketplace renderer connected to category entry and normal state refresh;
- full image-backed trailer catalog generated from uploaded utility, semi, tractor, cargo, liquid, car-hauling and steel drop-deck trailer assets;
- collapsed Recent Harvests and Forestry/Lumber help sections;
- registration and gameplay routing for all 619 supplied PNG assets across eight directories, including 170 purchasable road vehicles;
- commercial storefront/building investment properties with passive income and separate installable fixtures;
- underground bulk orders requiring sealed cases plus sellable Night Dust.

## Wiki and Library sources

The standalone player Wiki is maintained in `wiki/content.js` and the supporting `wiki/guides/` pages. Version 1.2.67 includes dedicated Home Upgrades, Forestry & Lumber, and Underground Market bulk-order guidance. The tracked GitHub Wiki Markdown lives in `docs/wiki/`, while the in-game Library seed content is maintained in `src/systems/document-library.js`.

The automated external GitHub Wiki publish workflow requires the repository Actions secret `WIKI_PUBLISH_TOKEN`. If that secret is not configured, the tracked Wiki source remains in the repository and the player-facing Pages Wiki still builds, but the separate GitHub Wiki synchronization cannot authenticate.

## Build and validate

Use Node.js and npm versions supported by `package.json`.

```sh
npm ci
npm run verify
npm run test:browser
npm run build:pages
npm run build:workspace
```

The verification workflow checks source integrity, asset registration, tests, deterministic simulation, static build output and the complete workspace package. Do not remove or replace supplied artwork to satisfy a test; correct the registry, mapping or test expectation instead.

## Delivery layout

The generated development workspace artifact contains:
- `source/` — full editable repository;
- `standalone/` — standalone HTML and all local runtime assets;
- `github-pages/` — complete static Pages deployment directory;
- `DELIVERY-MANIFEST.json` — source commit, file counts and SHA-256 parity;
- `README.md` — package-specific run and delivery instructions.

Serve the standalone directory over localhost rather than opening the HTML as a `file://` URL. The production Pages deployment is verified separately by the release workflow.
