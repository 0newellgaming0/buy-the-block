# Vehicle model assets

The vehicle studio is opened from **Car Racing → Open Garage & Customization**. It uses the vehicle catalog ID as the stable key between the garage, model registry, save data and racing career.

## Included authored sample

- Model: `models/sport-coupe/sample-sport-coupe.glb`
- Source: the newly supplied 2.25 MB binary glTF 2.0 sample.
- Registry: `manifest.json` → `vehicles.sport-coupe`
- Meshes: 15 mesh nodes with 15 named materials.
- Mapped material groups: body paint (`lambert10`, `lambert11`, `lambert13`, `phong1`), wheel/rim (`lambert4`, `lambert6`, `lambert12`, `phong2`) and glass (`lambert3`).
- The supplied model does not expose separately named body-kit, spoiler, wheel-set, interior or decal alternatives. The studio retains those existing controls and procedural preview behavior; the GLB manifest does not claim unsupported mesh swaps.

The previous generated sample is retained as `models/sport-coupe/previous-generated-sample-sport-coupe.glb`; it was not deleted.

## Optimize a model in Blender

A Blender Python script is included at `scripts/blender/optimize_vehicle_glb.py`. Open the source `.blend` file in Blender, then run:

```bash
blender --background your-vehicle.blend --python scripts/blender/optimize_vehicle_glb.py -- --output assets/vehicles/models/sport-coupe/sport-coupe-optimized.glb
```

The script applies rotation/scale, merges exact duplicate vertices, removes loose geometry, recalculates normals, optionally decimates dense meshes, downsizes image textures to a configurable maximum, packs images and exports GLB. It writes a JSON optimization report beside the output. It never overwrites the source file. Defaults target at most 120,000 triangles per mesh and 2K textures; use `--no-decimate` to skip geometry reduction or `--apply-decimate` to bake the reduction. Review the result visually before replacing the runtime sample.

## Runtime

The built-in WebGL2 renderer remains available for every catalog vehicle. The authored GLB adapter uses the locally vendored Three.js runtime; run `npm install` and `npm run vendor:three` to create `assets/vendor/three/`. No CDN is used at runtime.
