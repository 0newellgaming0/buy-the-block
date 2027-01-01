# Home Amenities and Workshop Stations · 1.2.56

## Property categories

The property amenity UI is split into garages, utility huts, storage buildings, furniture and gatherings, study and office, crafting stations, and garage workstations. The card layout uses a responsive grid and wrapping action controls. Player-facing cards use display names rather than raw store-image filenames.

## Installability rules

Only curated building and furniture catalogs can be installed as home additions. Loose tools, air pumps, watering cans, pallets, barrels, crates, buckets and caged containers remain inventory goods or supplies. Locked containers are loot-cache visuals and are rejected by the world-placement system.

## Buffs

- Gathering table and chairs: team-building, gang morale and gang-meeting bonuses.
- Office desk: intelligence and study XP.
- Carpentry station: carpentry skill and crafting discount.
- Garage workbench: vehicle maintenance and racing skill.
- Household seating and tables: comfort and a small team-building bonus.

## Crafting and food preparation

Carpentry station items are craft-only and must be crafted before installation. Carpentry and furniture recipes are hidden until a compatible station is installed and the crafting action enforces the same requirement. Stepstools and other small workshop outputs remain craft recipes. Food preparation is labeled separately from general crafting.

## Greenhouse and production inventory

Watering cans are reusable equipment required by growhouse batches. Palletized engines, tires, spark plugs and fasteners are inventory goods; automotive workshops expose production recipes that output these pallet items. Pallets are never installed as property furniture.

## Mission containers and loot

Delivery, logistics, cleanup, setup and community mission types can require wooden crates, barrels, buckets or caged containers. These supplies have inventory capacity metadata and are consumed by the mission supply system. Locked-container artwork is attached to random market-loot events and is not a placeable building.

## Source and regression coverage

- src/content/catalogs/uploaded-assets.js — uploaded inventory and curated home-asset mappings.
- src/content/catalogs/rpg.js — merged inventory catalog.
- src/systems/world-assets.js — installation eligibility and property placement.
- src/systems/property.js — active-home buffs.
- src/systems/inventory.js — crafting profiles, recipes and station gating.
- src/systems/production.js — palletized racing-parts production.
- src/systems/underground-market.js — watering-can equipment checks and loot-cache events.
- src/systems/missions.js — mission supply requirements.
- src/app.js and styles.css — categorized cards, display names and responsive layout.
- tests/home-amenities-catalog.test.js — amenity classification, installation rejection, buffs, crafting gates, production, greenhouse equipment and loot artwork.
