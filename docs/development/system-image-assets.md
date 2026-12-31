# System WebP image standard

BUY THE BLOCK uses a single optimized WebP atlas at `assets/system/system-icons.webp` for compact interface artwork. The 4×4 atlas is rendered through the classes in `styles.css`; do not replace these with emoji, text glyphs, SVG stand-ins, or platform-dependent icon fonts.

| Atlas cell | Asset key | Intended mapping |
|---|---|---|
| 1 | `player-portrait` | Player / individual profile |
| 2 | `people-group` | Contacts, residents, community personnel |
| 3 | `city-skyline` | City-level destinations |
| 4 | `neighborhood` | Residential neighborhoods |
| 5 | `corner-store` | Shops, cafes, retail |
| 6 | `bank` | Banking and financial services |
| 7 | `hospital` | Medical services |
| 8 | `rail-yard` | Warehouses, depots, industrial locations |
| 9 | `street-crew` | Gangs, crews, contested spots |
| 10 | `workshop` | Crafting, mechanics, repairs |
| 11 | `city-map` | Maps, routes, location discovery |
| 12 | `sports-car` | Vehicles and racing |
| 13 | `horse-stable` | Horses and equestrian gameplay |
| 14 | `forestry` | Forestry, timber and lumber |
| 15 | `education` | Courses, learning and documentation |
| 16 | `materials` | Supplies, resources and crafting materials |

## Profile persistence

The normalized save state contains `imageProfile.version` and `imageProfile.assignments`. Keys use `type:id`, such as `person:contact-42` or `city:newell-metro`; values must be known atlas asset keys. The profile image system validates assignments and falls back to the entity's system default when an assignment is missing or invalid. Assignments are part of the normal serialized save, so they follow the player profile through save, reload and export/import.

## Asset rules

- Use the original dedicated item artwork for catalog items when it exists; do not replace item art with a generic category tile.
- Use dedicated environment backgrounds for Vehicle Studio and gameplay scenes; do not reuse the forestry scene as a garage.
- Add new WebP assets to the atlas or a dedicated WebP path and update the mapping and regression test in the same change.
- Rebuild the generated service-worker precache with `npm run build:pwa`; never hand-edit its precache list.
