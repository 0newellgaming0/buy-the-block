# Agricultural Field Lifecycle Research for Satellite Maps

## Purpose and scope

This is a research/design note for connecting agricultural field areas on satellite maps 01 (Antelope Valley) and 05 (Transylvania) to one authoritative farming lifecycle. It does not implement a second farming simulator, create real-world business locations, assign property ownership from satellite imagery, or convert the current approximate overlay rectangles into surveyed parcels.

The repository currently has a Forestry/timber-stand lifecycle and an existing racing career, but no general agricultural field lifecycle or field-ownership model. The recommendations below describe the domain module that should be integrated with the existing game state, action dispatcher, inventory, machinery, storage, market and mission systems when that feature is authorized.

## Source-backed regional differences

### Map 01 — Antelope Valley, California

The Antelope Valley Regional Conservation Investment Strategy documents irrigated row and field crops north/east of Lancaster and north of Palmdale, plus orchards along foothill margins. Listed crops include alfalfa, small grains, hay, onions, carrots, potatoes, peaches, pears, nectarines, sweet potatoes and wheat; smaller areas include cherries, apples and grapes.

The regional water-management material identifies approximately 21,000 acres of irrigated agriculture over the Antelope Valley groundwater basin and lists alfalfa, grasses, grains, sweet potatoes, carrots, wheat, onions, pistachios and peaches among the crop types. This supports making irrigation availability, pumping cost, water demand and heat/water stress central to this map's farming gameplay.

Sources:
- [Antelope Valley Regional Conservation Investment Strategy, crop distribution](https://nrm.dfg.ca.gov/FileHandler.ashx?DocumentID=197234)
- [Lahontan Regional Water Quality Control Board, Antelope Valley irrigated agriculture and groundwater](https://www.waterboards.ca.gov/rwqcb6/board_info/agenda/2021/jan/item8.pdf)

### Map 05 — Transylvania / East Carroll Parish, Louisiana

LSU AgCenter describes East Carroll Parish as an agriculture-driven part of the Mississippi Delta, with approximately 74% of parish land dedicated to agriculture and production ranging from forestry to row crops. Its local agricultural research includes irrigation efficiency, soil fertility and nutrient management.

The LSU AgCenter's Northeast Research Station describes local agronomic work involving cotton, corn, soybeans, row rice, grain sorghum and wheat, on both sandy silt loam and heavy clay soils. The LSU AgCenter's East Carroll 2024 agricultural summary separately reports planted/harvested acreage and production values by crop. This supports soil-texture, drainage, water-management and crop-rotation differences rather than using the desert-water model from Antelope Valley.

Sources:
- [LSU AgCenter — East Carroll Parish](https://www.lsuagcenter.com/portals/our_offices/parishes/east%20carroll)
- [LSU AgCenter — Northeast Research Station](https://www.lsuagcenter.com/profiles/lbenedict/articles/page1638294971838)
- [LSU AgCenter — Agriculture: Backbone of Louisiana's Economy, 2024 summary](https://www.lsuagcenter.com/~/media/system/f/7/3/f/f73fcc65812783182db49366b534e6a0/p2382%202024%20ag%20summary_rh625pdf.pdf)

### Crop development should be stage-based

Extension sources describe crop development through recognizable vegetative and reproductive stages. Soybeans use VE/VC/V stages followed by R1–R8; corn uses VE through vegetative leaf stages and tasseling, followed by reproductive development through maturity. LSU AgCenter describes soybean stage identification as necessary for timely crop-management decisions, and USDA NASS publishes field-progress stage definitions for soybeans, corn and cotton.

Sources:
- [LSU AgCenter — Soybean Growth Stages and Management Tips](https://www.lsuagcenter.com/profiles/madeleinestout/articles/page1695243980239)
- [University of Minnesota Extension — Soybean growth stages](https://extension.umn.edu/agriculture/crop-production/soybean/soybean-growth-stages)
- [University of Minnesota Extension — Corn growth and development](https://extension.umn.edu/agriculture/crop-production/corn/growth-and-development)
- [USDA NASS — Crop Progress terms and definitions](https://www.nass.usda.gov/Publications/National_Crop_Progress/Terms_and_Definitions/)

## Recommended gameplay lifecycle

Use a persistent, field-level lifecycle rather than a fixed countdown or animation-driven timer.

1. **Field assessment and preparation** — field access, soil test, previous crop/residue, tillage or no-till choice, field condition and equipment readiness.
2. **Planting decision** — crop/variety, planting window, seed/input inventory, planting depth/spacing and available machinery.
3. **Emergence and establishment** — germination, emergence uniformity, early soil moisture and stand establishment.
4. **Vegetative development** — stage progression, root/leaf growth, nutrient demand, weed pressure and irrigation needs.
5. **Reproductive development** — flowering, pollination, pod/boll/grain formation and stage-sensitive management.
6. **Maturation** — maturity/harvest readiness, moisture, expected yield and harvest scheduling.
7. **Harvest and logistics** — equipment capacity, labor, field conditions, storage capacity, transport and sale/contract fulfillment.
8. **Post-harvest and rotation** — residue, soil recovery, cover/rotation decision, field maintenance and preparation for the next cycle.

Crop-specific stage definitions should be data-driven. Do not force every crop into identical stage durations or actions.

## Recommended simulation model

- Advance the crop lifecycle from accumulated growing-degree units and explicit environmental state, not from a visual animation.
- Persist the last simulation timestamp and advance the crop by deterministic daily/elapsed-time ticks when the game resumes.
- Use weather, rainfall, temperature, soil moisture, irrigation, drainage, soil texture, nutrient status and crop stage to influence growth and yield.
- Separate *stage progression* from *field condition*. A crop can advance while suffering water stress, poor nutrition, weeds or disease pressure; these should affect yield/quality rather than simply freeze every timer.
- Make player decisions consequential: irrigation timing, drainage maintenance, planting window, input use, equipment selection and harvest timing should change costs, risk and yield.
- Keep the simulation deterministic under a recorded seed/time input so existing deterministic gameplay tests remain meaningful.
- Use SVG/map overlays to visualize stage, moisture and field condition. Animation is presentation only; it must never advance the crop or determine a reward.

## Regional gameplay profiles

| Concern | Antelope Valley | Transylvania / East Carroll |
|---|---|---|
| Primary environmental constraint | Irrigation supply, pumping cost, heat and water stress | Rainfall, soil saturation, drainage, floodplain water management |
| Supported crop families from regional sources | Alfalfa/hay, small grains, wheat, onions, carrots, potatoes, sweet potatoes, orchard crops | Soybeans, corn, cotton, rice, grain sorghum, wheat |
| Field-management emphasis | Water budgeting, irrigation scheduling, soil/water quality, heat stress | Drainage, irrigation efficiency, soil texture, nutrient management, rotation |
| Map emphasis | Irrigated field blocks, desert/open terrain and access roads | Broad row-crop fields, river/floodplain, drainage and rural roads |

Talladega remains a motorsports map. Surrounding generic field overlays, if any are used, must not receive an agricultural lifecycle merely because they look like fields.

## Data and integration recommendation

A future single authoritative farming domain module should own field/crop state and expose actions through the existing action registry. Suggested records:

- **Field definition:** stable game ID, map ID, approximate display geometry, playable area/size, soil class, drainage/water attributes, access-road reference, and game-defined ownership/unlock state.
- **Crop cycle:** crop ID, variety/maturity group, planting timestamp, current stage, accumulated growing-degree units, moisture/nutrient/health condition, expected yield, harvest state and previous-crop/residue data.
- **Field activity:** timestamp, action, consumed inventory/equipment, cost, resulting field/crop state and progression/mission reference.

The map should select a generic field area and pass its stable game ID to the farming module. Inventory, machinery, storage, market and mission rewards must continue to use their existing authoritative systems. Do not add a second item store, business catalog, mission system or market.

## Geographic and ownership guardrails

- Current map overlays are approximate normalized image-space shapes, not surveyed parcel boundaries or legal property lines.
- Satellite imagery does not prove ownership, lease rights, access permission, crop species or exact acreage.
- Do not expose a field as player-owned, purchasable or playable until game data explicitly assigns its ownership/access state.
- Generic building-location areas remain generic; do not infer or display actual businesses.
- Do not create business markers, commercial listings or named real-world business profiles.
- Keep map 01 and map 05 field profiles distinct. Do not reuse one region's crop, soil or water assumptions for the other.

## Implementation readiness

Research is complete enough to define the direction, but implementation is not ready to be represented as complete. Before enabling field actions, the repository needs an approved field ownership/access model, stable map feature IDs, improved field geometry/calibration, a chosen crop set, a deterministic weather/time model and integration tests against the existing save, inventory, machinery, storage and progression contracts.
