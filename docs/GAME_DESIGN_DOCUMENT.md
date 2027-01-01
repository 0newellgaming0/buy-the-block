# BUY THE BLOCK — Game Design Document

**Workspace version:** 1.2.67  
**Document status:** Development reference; not a release specification  
**Implementation authority:** The source code and versioned system documents in this repository

## 1. Product overview

BUY THE BLOCK is a browser-based, offline-capable urban life, property, employment and entrepreneurship simulation. The player develops a life and local economy by earning money, improving a home, acquiring commercial property, working at named businesses, producing and trading goods, and progressing through character attributes and opportunities.

The game is delivered as a standalone HTML application and as a static GitHub Pages application. Local ES modules, source assets, a service worker and a versioned asset registry support offline-capable play.

## 2. Core design pillars

1. **Player-directed progression:** Players choose how to earn, invest, build skills and expand their holdings.
2. **Connected simulation systems:** Jobs, energy, attributes, businesses, production, inventory, missions and the economy affect one another.
3. **Meaningful ownership:** Homes, commercial premises, vehicles and equipment are persistent assets with clear acquisition and use cases.
4. **Active and passive income:** Employment and player actions provide active earnings; owned businesses and commercial investment properties can provide passive income.
5. **Readable, asset-led interfaces:** Catalogs and management pages use the supplied artwork, consistent cards, clear categories and collapsible help.
6. **Offline-first delivery:** The standalone application and Pages build share the same verified HTML, assets and service-worker metadata.

## 3. Core player loop

The primary loop is:

1. Explore available work, opportunities, shops, properties and local destinations.
2. Earn money through employment, business activity, production, missions and sales.
3. Spend money on housing, upgrades, commercial investment properties, fixtures, vehicles and supplies.
4. Improve character attributes and unlock better roles, promotions and opportunities.
5. Produce, transport and sell goods; complete orders and missions using the correct products.
6. Reinvest earnings to expand the player's property, business and production portfolio.

The loop is designed to support multiple paths rather than require one fixed progression sequence.

## 4. Player progression and employment

Player progression uses character attributes including Intelligence, Manor and Endurance, alongside experience and level requirements defined by the implemented systems. Employment is attached to named businesses and positions with requirements, gains, buffs and progression opportunities.

Employment is a scheduled activity: shifts consume energy, while employed players can receive passive attribute and experience progression according to the job definition. Promotions are gated by the relevant progression requirements. A job's business artwork should match the corresponding business listing.

See [Employment and Career Progression](wiki/Employment-and-Career-Progression.md) and the versioned employment/mission implementation notes in [development documentation](development/).

## 5. Housing and home upgrades

Homes are owned properties that can be improved through categorized upgrades. The Home Upgrades directory presents stacked category cards that open item-specific upgrade pages. Upgrade definitions control cost, prerequisites, tier/level requirements and their gameplay effects.

Home improvements are distinct from forestry equipment and commercial business premises. The Home Wood Planer uses the supplied woodworking-machine artwork in the Home Upgrades experience. Help content is kept in collapsible sections so the management interface remains focused.

## 6. Commercial property, businesses and fixtures

Commercial premises can be acquired as investment properties. Investment properties are ownership assets that generate passive rental income; they are not interchangeable with ordinary installable fixtures.

The commercial-property catalog includes storefronts and buildings such as retail premises, food businesses, offices and sawmill premises. Investment listings expose their property classification and passive-income behavior.

Fixtures such as ATMs, arcade equipment and food pantries are separate assets installed at eligible owned business locations. A fixture is not itself a storefront or investment property. Business cards and employment cards use the corresponding supplied business artwork.

See [Property, Businesses and Assets](wiki/Property-Businesses-and-Assets.md) and [Commercial Investment Fixtures and Lab Missions](COMMERCIAL_INVESTMENT_FIXTURES_AND_LAB_MISSIONS_1.2.57.md).

## 7. Crafting, production, forestry and lumber

Production systems transform inventory and gathered resources into useful products. Forestry is organized around timber-stand destinations and the Chop Wood action; the stand choices are separate linked destination cards. Forestry environment artwork belongs to the relevant chopping destination, not to unrelated machinery or commercial business cards.

Lumber processing and the Newell Lumber Mill are represented separately from forestry equipment. The mill uses its supplied commercial carpentry storefront artwork. Recent harvest history and Forestry/Lumber help are collapsible by default.

Home woodworking upgrades remain part of the housing system. Their artwork is used on the Home Upgrades page rather than turning the Forestry & Lumber page into a machinery catalog.

See [Forestry and Lumber](wiki/Forestry-and-Lumber.md), [the 1.2.60 catalog implementation notes](BUY_THE_BLOCK_1.2.60_CRAFTING_FORESTRY_CATALOG_PAGES.md), and [the development forestry guide](development/forestry-and-lumber.md).

## 8. Vehicles, machinery and assets

Vehicles, machinery, tools, furniture, housing, neighborhood props, industrial assets, forestry/lumber assets and commercial-property assets remain separate source categories. The canonical registry maps each supplied image to its gameplay catalog or world-asset role.

Version 1.2.67 retains the 619 PNG asset registry across eight directories. All 170 road-vehicle images are connected to purchasable vehicle definitions. The Machinery & Work Equipment marketplace renders the registered machinery catalog when opened and refreshes listing ownership with the application state. Trailer listings are generated from the uploaded trailer assets rather than treating the Steel Drop-Deck as a unique trailer option. Machinery remains a separate catalog and is not folded into the core forestry destination page.

The trailer catalog includes utility, semi, tractor, cargo, water, fuel, car-hauling and steel drop-deck variants with their original artwork and individual cargo profiles. See [Uploaded Asset Registry](wiki/Uploaded-Asset-Registry.md), [Asset to Gameplay Integration Audit](qa/ASSET_TO_GAMEPLAY_INTEGRATION_AUDIT_1.2.45.md), and [Vehicle and Item Image Audit](qa/VEHICLE_AND_ITEM_IMAGE_AUDIT.md).

## 9. Markets, goods and missions

The game supports ordinary trade goods, buyer sales and underground-market products. Mission requirements must match the product being ordered and the type of requester. Bulk orders use sealed shipping cases **in addition to** the bulk product requested; Night Dust remains a sellable product and can be required by an underground bulk order.

Missions should use coherent requesters, quantities, fulfillment locations and product requirements. A mission must not describe a non-business character or unrelated role as a wholesale buyer.

See [Underground Market and Buyer Sales](wiki/Underground-Market-and-Buyer-Sales.md) and [Missions and Opportunities](wiki/Missions-and-Opportunities.md).

## 10. Interface and help conventions

- Use stacked linked cards for top-level categories and destinations.
- Use item cards and detail views for individual upgrades, assets and catalog entries.
- Use supplied artwork only for the item or business it represents; do not substitute unrelated images.
- Keep help and guide content inside collapsible sections, collapsed by default.
- Keep destination selection separate from equipment catalogs and business investment catalogs.
- Preserve existing icons and source artwork; additions should register and route assets rather than replace them.

## 11. Technical architecture and delivery

The repository contains the editable application, source modules, catalogs, systems, original assets, Wiki, development documentation, tests, build scripts and GitHub workflows. The standalone application uses local ES modules and local assets. The Pages payload is generated from the verified source build and includes the complete static deployment directory, service worker and `.nojekyll`.

The development workspace package contains:
- `source/` — the complete editable repository;
- `standalone/` — the standalone HTML entry point and required local runtime files;
- `github-pages/` — the complete static deployment payload;
- `DELIVERY-MANIFEST.json` — source commit, file counts and HTML SHA-256 parity.

## 12. Quality and release gates

Changes are validated progressively and as a complete system. The release workflow includes content/asset validation, unit and integration tests, deterministic simulation, build verification, browser/offline-shell checks, workspace packaging and deployment verification.

Asset validation must verify both directions: every registered asset exists, and every supplied PNG in the tracked asset directories is registered. Tests should also verify that catalog entries resolve to gameplay definitions and that business, employment, mission and image mappings remain coherent.

## 13. Canonical references

- [Gameplay Systems](wiki/Gameplay-Systems.md)
- [Property, Businesses and Assets](wiki/Property-Businesses-and-Assets.md)
- [Employment and Career Progression](wiki/Employment-and-Career-Progression.md)
- [Forestry and Lumber](wiki/Forestry-and-Lumber.md)
- [Missions and Opportunities](wiki/Missions-and-Opportunities.md)
- [Underground Market and Buyer Sales](wiki/Underground-Market-and-Buyer-Sales.md)
- [Uploaded Asset Registry](wiki/Uploaded-Asset-Registry.md)
- [QA Strategy](qa/QA_STRATEGY.md)
- [Release Gates](qa/RELEASE_GATES.md)
- [Development Workflow Testing](development/workflow-testing.md)
