# Vehicle and item artwork identity audit

This audit records visual checks against the original PNG/WebP assets in the repository. Original artwork files were not renamed, replaced, recolored, or overwritten. Catalog metadata was corrected to describe the pictured subject.

## Corrected road-vehicle identities

| Original artwork | Verified pictured subject | Catalog treatment |
|---|---|---|
| `store_suzuki.png` | Four-door compact sedan | Passenger vehicle; no longer classified as a motorcycle |
| `store_suzukiClean.png` | Four-door compact sedan, clean trim | Passenger vehicle; no longer classified as a motorcycle |
| `store_rx125.png` | Dual-sport/off-road motorcycle | Named RX125 dual-sport motorcycle; not described as a street sport bike |
| `store_charger.png` | Police-liveried pursuit sedan with front push bar | Police pursuit sedan |
| `store_CrownNic.png` | Classic full-size sedan | Classic full-size sedan |
| `store_FordCrownVic01.png` | Crown Victoria-style sedan with front guard | Reinforced Crown Victoria sedan; not called armored |
| `store_1500Chevy.png`, `store_17CC.png`, `store_21Ford.png`, `store_86Ford.png` | Pickup trucks | Truck classification |
| `store_fordLightning01.png`, `store_tacoma.png` | Performance/utility pickups | Truck classification |
| `store_series200.png`, `store_series2001.png`, `store_series50003.png` | Pickup/utility trucks | Truck classification |
| `store_pacific.png` | Heavy off-road mining truck | Truck classification |
| `store_k51978.png` | Older off-road utility SUV | Utility vehicle classification |
| `store_steelDropDeck.png` | Lowboy drop-deck equipment trailer | Removed from construction materials and registered as a static industrial transport/world-placement asset; it is not treated as a self-propelled vehicle |

## Progression vehicle artwork

Progression vehicles now derive their display name and category from the actual canonical image target, rather than cycling a fixed list of names independently of the image. This prevents a bicycle, scooter, sedan, pickup, van, SUV, or supercar image from being paired with an unrelated progression label.

The reviewed canonical artwork includes:
- `vehicle-07.webp`: road bicycle
- `vehicle-08.webp`: classic muscle car
- `vehicle-09.webp`: performance sedan
- `vehicle-10.webp`: full-size pickup
- `vehicle-11.webp`: classic full-size sedan
- `vehicle-12.webp`: armored off-road SUV
- `vehicle-13.webp`: luxury utility SUV
- `vehicle-14.webp`: city scooter
- `vehicle-15.webp`: compact hatchback
- `vehicle-16.webp`: older four-door sedan
- `vehicle-17.webp`: luxury executive sedan (not armored)
- `vehicle-18.webp`: cargo van
- `vehicle-19.webp`: sports coupe
- `vehicle-20.webp`: heavy armored off-road SUV
- `vehicle-21.webp`: rally performance SUV
- `vehicle-22.webp`: exotic supercar

**Artwork gaps intentionally not disguised:** the current verified artwork set does not contain an armored executive sedan or a conventional street-performance motorcycle. The luxury executive sedan artwork is not armored; the RX125 artwork is a dual-sport motorcycle. These variants must not be advertised with those mismatched images. They should be added only when the correct source artwork is identified or supplied.

## Corrected item and construction identities

| Original artwork | Correct catalog identity |
|---|---|
| `store_airPump01.png` | Stationary tire air station (non-equippable service supply) |
| `store_carJack.png` | Hydraulic floor jack |
| `store_chair04.png` | Plastic utility chair |
| `store_batteryBoxOld.png` | Electrical utility cabinet |
| `store_boltsPallet.png` | Boxed automotive parts pallet |
| `store_brickStack01.png` | Concrete masonry block pallet |
| `store_constructionMaterial04.png` | Concrete culvert ring |
| `store_constructionMaterial05.png` | Construction pipe bundle |
| `store_constructionMaterial06.png` | Concrete drainage pipe |
| `store_scrapPallet.png` | Caged equipment pallet |

The drop-deck trailer is not a material bundle or a self-propelled vehicle. It remains an industrial-yard world asset rather than being offered as a drivable vehicle.

## Regression coverage

`tests/qa/content-integrity.test.js` checks:
- local existence of every road-vehicle, uploaded inventory, and construction-material image path;
- the Suzuki sedan and RX125 motorcycle classifications;
- truck and SUV classifications for reviewed ambiguous filenames;
- the drop-deck trailer catalog entry;
- all 49 progression vehicle labels against their canonical artwork profiles;
- the reviewed item/construction image-to-name mappings.

This audit does not claim that every vehicle has a unique 3D model. PNG catalog artwork and the optional GLB vehicle-preview registry are separate asset layers.


## Full asset-role and crafting follow-up

The uploaded asset registry is not a universal business catalog. Commercial candidates now exclude arcade cabinets, standalone fuel tanks, and barber-shop fixture sets; these remain commercial fixtures/props and do not create passive-income businesses. A building or premises must represent an actual operating location before it can become a business listing.

Forestry assets now distinguish equipment from natural/site-detail artwork. Stumps, broken/decorative trees, wood barrels, wood boxes, and loose crates are non-placeable natural/site features. The world-placement action rejects these entries instead of treating every forestry image as installable equipment. Front loaders, sawmills, saws, and other actual forestry equipment remain eligible for forestry-site placement.

The uploaded reusable storage barrel is a storage supply rather than a generic raw material. It is included in the carpentry crafting outputs and uses the existing wood-plank, wood-board, and fastener material economy. Existing uploaded equipment recipes remain covered by the integration tests. Original artwork paths are preserved; no source images are replaced or renamed.
