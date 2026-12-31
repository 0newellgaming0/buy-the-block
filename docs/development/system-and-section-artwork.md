# System and section artwork

BUY THE BLOCK keeps three visual layers separate:

- **Navigation artwork:** compact menu glyphs, retaining the original navigation labels and icon presentation.
- **System icons:** compact supplemental UI glyphs from `assets/system/system-icons.webp`; this small 4×4 sheet is not enlarged for section cards.
- **Section and subsystem artwork:** large, responsive artwork sourced from the original item and vehicle vector atlases and the original marketplace sprite sheet.

## Large section artwork

The section registry is `src/ui/section-artwork.js`. It uses:

- `assets/source/marketplace-items-spritesheet.png` — the original 4×4 high-resolution marketplace sheet, rendered as individual large cells with CSS background positioning. The source image is not modified.
- `assets/catalog/item-crafting-sprite-atlas.svg` — 256×256 vector item artwork, addressed through its named SVG view fragments.
- `assets/catalog/vehicle-sprite-atlas.svg` — 256×256 vector vehicle artwork, addressed through its named SVG view fragments.

Every icon used by `PAGE_SECTION_ICON_MAP` must resolve to one of these large-artwork sources or an explicit approved fallback. Exactly eight section icons currently have no suitable large source asset: `dna`, `target`, `moon-star`, `chart-line`, `chart-bar`, `flame`, `neighborhoods`, and `horse`. These retain their compact glyphs in the artwork tile; they are not enlarged from the 16px system sheet and do not introduce extra emoji artwork. The fallback set is regression-tested and must not grow silently.

The 63px `assets/system/system-icons.webp` remains reserved for compact interface glyphs. It is not stretched into large section artwork. The original marketplace sheet and item images remain separate from this presentation layer.

## Responsive rendering

Section cards use a large artwork tile that scales with the card layout. Vector artwork preserves its native aspect ratio. Marketplace cells use a 4×4 background grid with the original sheet at 400% background sizing, selecting one source cell without modifying or duplicating the original image. CSS keeps the artwork centered and prevents the small system glyph sheet from being used as a large image.

## Forestry scene artwork

Forestry uses a separate live canvas preview. Each stand has its own saved image path, zoom, and focal-point adjustments. Add high-resolution WebP or PNG images under `assets/environments/forestry/`, then set the path in Forestry's **Adjust scene image** controls. The renderer reports the loaded source dimensions and uses a high-DPI canvas. Aim for at least 1600 × 900 for desktop scenes. No replacement scene art is bundled.

Forestry preview controls are independent of the section artwork registry. Neither system modifies original item images or sprite sheets.
