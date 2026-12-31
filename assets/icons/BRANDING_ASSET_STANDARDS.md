# BUY THE BLOCK icon and branding standards

**Product:** BUY THE BLOCK 1.2.40  
**Developer brand:** Newell Gaming

The icon artwork intentionally reuses the existing Newell Gaming gorilla mark because BUY THE BLOCK and NGIL Dashboard share the same developer. Product-facing asset filenames, manifest entries, browser references and platform icon paths are named for **BUY THE BLOCK**. Do not substitute a new game-specific symbol or relabel the developer brand as the product.

| Use | Asset | Status |
|---|---|---|
| Browser favicon | `buy-the-block-32.png` | Integrated in `index.html` |
| Browser/Windows ICO | `buy-the-block.ico` | Integrated as browser icon reference; installer wiring depends on a native installer project |
| Apple touch icon | `buy-the-block-180.png` | Integrated in `index.html` |
| PWA icons | `buy-the-block-192.png`, `buy-the-block-512.png` | Integrated in manifest |
| Linux hicolor | `platforms/linux/hicolor/<size>x<size>/apps/buy-the-block.png` | Assets prepared; native package desktop-entry integration pending |
| macOS | `platforms/macos/buy-the-block.icns` | Asset prepared; `.app` bundle integration pending |
| Android/iOS native | Native adaptive/AppIcon catalogs | Pending native platform projects; not fabricated |

All raster assets are generated from the existing transparent Newell Gaming developer mark. The macOS ICNS is a product-named copy of the existing developer-brand icon. The source artwork is preserved in the original `newell-gaming-developer-mark-source.png` asset for traceability.
