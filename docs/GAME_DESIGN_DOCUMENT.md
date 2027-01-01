# BUY THE BLOCK · Game Design Document

## Product vision

BUY THE BLOCK is an offline-first urban life and crime role-playing game. The player builds a character, develops skills, earns and manages money, acquires assets, explores Newell Metro, builds relationships and crews, and chooses how to progress through legitimate and underground opportunities.

The browser application is the playable product. Core gameplay and saves run locally; the hosted HTTPS experience supports reliable asset loading, service-worker caching and installation through supported browsers, including iOS Safari.

## Design pillars

1. **Player-directed progression:** career, education, business, property, racing, exploration and underground paths can develop in parallel.
2. **Connected simulation:** money, inventory, skills, reputation, heat, stamina, facilities and production have shared consequences.
3. **Persistent ownership:** owned property, vehicles, businesses, facilities, inventory and production state remain part of the player's save.
4. **Readable visual language:** catalog items and facilities use actual local artwork, consistent image tiles and meaningful pictograms—not text placeholders.
5. **Offline-first delivery:** the standalone app, local assets, persistent browser save and service-worker shell support continued play after initial loading.

## Core gameplay loop

1. Explore the city and open a dedicated subsystem.
2. Choose an activity, contract, purchase, production batch or encounter.
3. Spend the required time, money, energy, stamina or materials.
4. Resolve the action and receive items, income, experience, progression or ownership.
5. Reinvest rewards into skills, equipment, facilities, property, vehicles and new opportunities.

## Player progression

Character attributes and skill points support work, education, crafting, combat, racing and social systems. Street Reputation and Heat are distinct progression tracks. Each has at least ten ranks and five levels per rank; level and rank advances award skill points.

## Employment and career progression

Employment connects named businesses to playable career positions. Each position uses the employer's supplied business-building artwork, has its own entry requirements and shift costs, provides passive income and passive Intelligence, Manual Labor and Endurance XP while employed, and awards immediate gains when the player works an Energy-consuming shift. Promotions can be reached through shift experience or the relevant working-stat milestones. Job points unlock employer-specific buffs that improve pay, Energy efficiency, passive income or working-stat growth.

## Underground market and player sales

The Underground progression path combines tier-gated activities with a player-directed buyer and sale loop. Players source fictional trade goods, find limited-time buyer leads, compare requested quantities and payouts, accept one buyer order, fulfill it from inventory and manage the resulting heat. Successful sales pay cash and award XP and reputation; cancelling an accepted order does not consume stock. Mission and opportunity cards explain their costs, risks, objective sequences and rewards before the player commits.

## Economy, inventory and crafting

The economy connects employment, business income, purchases, trading, production and expenses. Inventory capacity counts **unique item types**, not total units. Copies of the same item stack in one slot. Crafting recipes consume their defined materials and produce their specified outputs; material artwork is displayed in the Marketplace and inventory interfaces through the shared catalog image renderer.

## Forestry and lumber

Forestry is a persistent resource-gathering and processing system. Chopping costs one stamina. Logs are stackable inventory items. Each processed log produces rank-scaled planks and boards plus one stack of firewood. Commercial mill tiers increase processing speed and the plank/board output. Supplied board-stack and firewood-stack PNGs are product artwork only and are not installable world props. Refined lumber is consumed by supported carpentry, furniture, outdoor and tool recipes.

See [Forestry and Lumber](development/forestry-and-lumber.md).

## Labs and fictional cannabis growhouses

Research labs and growhouses are distinct purchasable production facilities. A facility can only start recipes assigned to its facility type. Growhouses produce fictional in-game cultivars through timed batches. Production requires the catalogued seed, grow-medium and nutrient-kit inputs; completed batches add the cultivar output to the player's inventory.

The growhouse progression includes Pine Ridge, Riverfront and Industrial facilities, and the Pine Kush, River Haze, Midnight OG and Citrus Diesel cultivar outputs. Facilities, cultivars and production inputs use their retained local WebP or SVG artwork through the shared catalog image renderer; available artwork is never replaced with emoji or text placeholders.

See [Growhouses and Cultivars](development/growhouses-and-cultivars.md).

## Crews, gangs and combat

Gang members have their own health, recovery, equipment and vehicle assignments. Ready members participate in encounters while injured members recover. Hospital treatment and payment update member health and availability. Equipment and assigned vehicles use the same catalog artwork as the rest of the game.

## Vehicles and racing

Vehicles are owned assets with persistent condition and configuration. Racing and customization are dedicated activities with progression, race records and vehicle-specific attributes. The interface opens subsystem pages rather than nesting unrelated gameplay inside directory cards.

## World exploration and city systems

The city directory provides access to dedicated locations and services. Searching the city can reveal loot and discoveries; rewards are recorded in the save and inventory. Markets, services, businesses, education, housing, racing and other destinations remain separate subsystems connected by player progression.

## Application architecture

- `index.html`, `styles.css`: application shell and presentation.
- `src/app.js`: interface rendering and event routing.
- `src/core/`: game engine, state, determinism and shared foundations.
- `src/content/catalogs/`: data-driven game content and image references.
- `src/systems/`: gameplay rules and state transitions.
- `assets/`: local interface, catalog, environment and application artwork.
- `tests/`: gameplay, content, visual asset, workflow and documentation regression checks.
- `scripts/`: validation, simulation, PWA, Pages and workspace packaging.

## Quality and release requirements

A request is not ready for release until content validation, unit/regression tests, deterministic simulation, PWA/Pages build, browser smoke tests and complete workspace packaging pass. Documentation must identify the authoritative source files and regression coverage for each changed system.

The request-specific branch is merged into `main` only after the parallel `developer` workspace has also passed its regression, documentation and packaging checks. The `developer` branch itself is never merged into `main`.
