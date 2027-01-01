# BUY THE BLOCK icon and branding standards

**Product:** BUY THE BLOCK 1.2.49  
**Developer brand:** Newell Gaming

The icon artwork intentionally reuses the existing Newell Gaming gorilla mark because BUY THE BLOCK and NGIL Dashboard share the same developer. Product-facing asset filenames, manifest entries and browser references are named for **BUY THE BLOCK**. Do not substitute a new game-specific symbol or relabel the developer brand as the product.

## Minimum raster dimensions

Every raster image retained in this repository must be at least **256 × 256 pixels** in every embedded representation. Small favicon, touch-icon, ICO, ICNS and Linux hicolor variants are not stored. Browser and PWA consumers use the approved 256px and 512px PNG assets; native platform packages must derive any required icon sizes during packaging rather than storing sub-256 source images.

| Use | Asset | Status |
|---|---|---|
| Browser favicon | `buy-the-block-256.png` | Integrated in `index.html` |
| Apple touch icon | `buy-the-block-256.png` | Integrated in `index.html` |
| PWA icons | `buy-the-block-256.png`, `buy-the-block-512.png` | Integrated in manifest |
| Linux package source | `buy-the-block-256.png`, `buy-the-block-512.png` | Source artwork prepared; package-specific sizes generated at build time |
| Windows/macOS | 256px/512px PNG source | Native installer/app packaging integration pending |

All retained raster assets are generated from the existing transparent Newell Gaming developer mark. The source artwork is preserved in the original `newell-gaming-developer-mark-source.png` asset for traceability.
