# System, section, and Forestry artwork

BUY THE BLOCK keeps three visual roles separate:

- Navigation glyphs remain compact interface controls.
- Section artwork uses the existing vector item atlas through its named 256 × 256 view cells. The section card presents these at 88 px on desktop and 72 px on narrow screens, preserving aspect ratio and allowing the browser to rasterize the SVG at device pixel density.
- Item artwork and the original item sprite sheets remain unchanged.

## Why the old system artwork looked blurry

The legacy `assets/system/system-icons.webp` is only 63 × 63 pixels overall. Its 4 × 4 grid therefore contains approximately 16 × 16 pixels per icon. It is suitable only for compact UI glyphs; enlarging it for system or section artwork necessarily magnifies the tiny source.

The existing `assets/catalog/item-crafting-sprite-atlas.svg` declares 256 × 256 view cells. Section artwork uses those vector views where a suitable existing asset is available. Sections without a suitable large source retain their small glyph rather than presenting an enlarged low-resolution sprite. This registry is in `src/ui/section-artwork.js`.

## Forestry scene artwork

Forestry uses a separate live canvas preview. Each stand has its own saved image path, zoom, and focal-point adjustments. Add high-resolution WebP or PNG images under `assets/environments/forestry/`, then set the path in Forestry's **Adjust scene image** controls. The renderer reports the loaded source dimensions and uses a high-DPI canvas. Aim for at least 1600 × 900 for desktop scenes. No replacement scene art is bundled.

The preview controls and image adjustments are independent of the section artwork registry. Item images and sprite sheets are not modified by either system.
