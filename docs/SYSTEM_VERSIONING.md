# System versioning

BUY THE BLOCK uses the `package.json` version as the canonical application version.

## Release sequence

1. Increment the package version for each release candidate.
2. Update the HTML document title and visible footer version, add the versioned addendum to the existing `docs/GAME_DESIGN_DOCUMENT.md`, and point the footer to that addendum. Do not create a separate release-note file when the GDD addendum is the requested release record.
3. Run `npm run build:pwa` to regenerate the service-worker precache and cache identity from the actual workspace.
4. Run all unit, regression, documentation, asset-integrity and browser smoke tests.
5. Publish the tested request branch to the parallel `developer` branch without merging `developer` into `main`.
6. Merge only the request-specific branch into `main` after required checks pass.
7. Verify the deployed Pages payload and standalone package use the same version and asset set.

## Asset versioning

Any asset reference change requires a regenerated precache and a new service-worker cache identity. Original baseline assets are immutable; feature artwork is added as separate WebP files. Never reuse an old cache identity after changing local assets.
