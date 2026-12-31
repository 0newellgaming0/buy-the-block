# BUY THE BLOCK 1.2.40

BUY THE BLOCK is a static browser RPG. The full source tree includes the modular game, content catalogs, local assets, wiki, tests, build scripts and the generated single-file standalone build.

## Run locally

Use a local HTTP server so the app has a browser origin and service-worker-capable context:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/` in a browser. The hosted app's IndexedDB bootstrap and service worker are enabled on HTTPS and localhost.

## iPhone and iPad launch

Do not tap `BUY_THE_BLOCK_STANDALONE.html` in Files and expect the game to run. Files opens HTML attachments in Quick Look, which is a document preview rather than Safari's JavaScript application runtime.

For iOS, deploy this project root as a static site over HTTPS. Open that HTTPS URL in Safari, choose Share → Add to Home Screen, keep the web-app option enabled, and launch the new Home Screen icon. The service worker caches the local application modules and assets after the first online visit. Save data is stored on the same app origin using localStorage with an IndexedDB mirror and previous-save snapshot. Export a JSON save from Settings before moving to another device or origin.

Full steps and acceptance boundaries: `docs/IOS_SAFARI_LAUNCH_AND_VALIDATION.md`.

## Verification

```bash
npm test
npm run verify
```

The verification pipeline tests gameplay systems, rebuilds the 55-module standalone HTML, checks standalone source parity and interaction smoke behavior, validates the wiki and generates the PWA service worker. Automated tests do not replace physical iOS Safari acceptance.


## GitHub Pages drag/drop deployment

The full source includes a separate `github-pages/` directory. It is a complete static deployment payload with the game, modules, local assets, wiki, manifest and service worker. Upload the contents of that directory to the repository root or `docs/`, then configure Settings → Pages → Deploy from a branch to publish that location. GitHub's branch-based Pages source selector does not support choosing an arbitrary `github-pages/` directory directly. See `github-pages/README.md` for the exact steps.


## GitHub Pages deployment

See [GitHub Pages Deployment Guide](docs/GITHUB_PAGES_DEPLOYMENT_README.md) for drag-and-drop publishing, repository-root and `/docs` deployment, terminal Git commands, updates, and validation.

## Add your own 3D vehicle models

Vehicle Studio now includes an optional local GLB/glTF model adapter. Add models under `assets/vehicles/models/<vehicle-id>/`, register them in `assets/vehicles/manifest.json`, and use stable material/node names for paint, wheels, glass, body kits, spoilers and decals. The studio includes an actual interactive WebGL2 3D sample sport coupe and generates 3D preview geometry for every catalog vehicle. The optional local Three.js runtime loads the included authored GLB and future user-supplied models; the 2D compatibility view is reserved for browsers without WebGL2. See [`docs/library/vehicles/ADDING_3D_VEHICLE_MODELS.md`](docs/library/vehicles/ADDING_3D_VEHICLE_MODELS.md) for file formats, size and polygon recommendations, folder layout, manifest examples, naming conventions and testing steps.

Vehicle Studio is linked directly from the Car Racing Career overview. New players can open a non-owning sample garage to inspect and try customization; save/build ownership actions unlock when a vehicle is owned. The model import guide documents GLB naming, component slots and the included sample model.

## Performance workshop balance

Racing parts now have individual icons and tiers. Engine and lightweight parts apply percentage modifiers to each vehicle's own power baseline; tires, suspension and brakes apply percentage modifiers to its handling baseline. Aggregate caps prevent runaway stacking, the safety cage reduces incident probability, and the workshop previews the projected gain for the selected vehicle before purchase. Race history records the effective performance snapshot alongside the vehicle's cosmetic build.

All catalog vehicles, generated progression vehicles, new purchases and legacy owned vehicles are guaranteed a minimum cargo capacity of 10. The current save format is schema 12 and reads schema 11 and older saves through the migration path.

Vehicle assets include the newly supplied sport-coupe GLB and a Blender optimization utility at `scripts/blender/optimize_vehicle_glb.py`. See `scripts/blender/README.md` for the command, texture and triangle budgets, and export workflow. The sample GLB maps only its actual body, wheel and glass material groups; the existing procedural preview remains available for the full component-customization experience.


## Education & degree programs
The Education & Skills system includes categorized courses and multi-course curricula for chemistry, scientific research, business administration, automotive engineering, real estate, construction, public safety, wellness, logistics and digital commerce. Course prerequisites, study-session progression and one-time degree graduation rewards are persisted. See `docs/EDUCATION_DEGREES_AND_CURRICULUM_1.2.40.md`.

### World progression and gang systems
See [World Progression, Gang Combat, Lab Contracts and City Loot](docs/WORLD_PROGRESSION_GANG_COMBAT_CITY_LOOT_1.2.40.md) for job-specific attribute growth, turn-based crew combat, gang hospitalization and treatment, auto-equipment, gang vehicle assignment, lab-output missions and district loot searches.
