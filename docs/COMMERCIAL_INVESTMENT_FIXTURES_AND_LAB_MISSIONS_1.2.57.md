# Commercial Investment Properties, Business Fixtures and Underground Progression · 1.2.57

## Purpose and asset roles

Commercial storefront artwork represents three distinct gameplay roles:

1. **Commercial investment properties** are acquired into the business portfolio and generate passive commercial rental income through the existing hourly business-accrual system. They are independent properties, not fixtures installed into another business.
2. **Operating businesses** are purchasable locations with their own income, operating costs, condition, efficiency, guards and management profile.
3. **Business fixtures** are smaller amenities installed at eligible owned operating businesses. The 1.2.57 fixture catalog includes arcade machines, ATMs and food pantries.

Company01 property shells, banks, pharmacies and four-bay garages are not fixture-installation targets. The fixture placement service rejects them even if a player manually invokes the placement action. Food pantries are restricted to food/retail and related locations; arcade machines are restricted to entertainment, retail and suitable hospitality locations. ATMs are limited to eligible operating retail, food, fuel and entertainment locations.

Generic commercial storefront candidates classified as commercial property, plus the Company01 property shells and four-bay garage investment, use the existing business portfolio and hourly passive-income accrual rather than introducing a second rental engine. They are marked with `investmentProperty` and `passiveRentalIncome` so UI and placement rules can distinguish them from operating locations.

## Supplied storefront artwork

The uploaded asset registry remains the source of truth for image paths. Bank uses `assets/commercial-property-business-locations/store_bank.png`; the hospital/health destination uses `store_pharmacy.png`. The Scope the Scene directory now uses storefront artwork for its market and commerce destinations, including the street market, labs, forestry, businesses, items market and player exchange. No source artwork is renamed or replaced.

## Underground buyer leads

Buyer leads are generated into `undergroundMarket.buyerOffers`. Save normalization must preserve:
- `buyerOffers`
- `activeSale`
- `salesCompleted`

Dropping these fields during normalization caused the UI to display the empty-state message after the action reported three generated leads. The normalization layer now retains all three fields so the buyer cards and accepted sale state survive action commits and reloads.

## Street-network and progression product requirements

Every street-network activity requires lab products in inventory, and the required quantities are consumed when the activity begins:

| Activity | Required lab products |
|---|---|
| After-hours favor | 1 Street Supply |
| Unlisted resale | 2 Blue Tabs |
| Backroom connection | 2 Night Dust, 1 Blue Tabs |
| Crew assignment | 2 Red Crystal, 2 Night Dust |

Every generated mission-board progression contract also receives a context-specific lab-product requirement in addition to its existing packaging, repair, food, equipment and mission-container requirements. The lab product is consumed when the player accepts the mission. The mission briefing names the product and quantity; the action handler independently validates and consumes the inventory so a UI-only bypass cannot skip the requirement.

## Help and instructions

The Underground guide belongs inside the existing page-generated **Help & instructions** disclosure. It is not a separate page card or page-menu destination. This follows the common page layout used by the rest of the game: section cards remain focused on gameplay, while the collapsible help disclosure contains the instructions for the subsystem.

## Acceptance criteria

- Buyer discovery creates three leads and all three remain visible after state normalization.
- Accepted buyer orders survive normalization and retain the selected offer.
- Investment-property listings have passive-income metadata and accrue income through the existing business system.
- Fixture catalog contains only arcade machines, ATMs and food pantries for this placement workflow.
- Bank, company/office property, pharmacy and four-bay garage locations reject fixture placement.
- Appropriate retail/hospitality businesses can accept eligible fixtures.
- Bank and hospital Scope the Scene cards use the supplied bank and pharmacy storefront assets.
- All four street-network activities require and consume their tiered lab products.
- All 19 progression mission categories require and consume a context-specific lab product at mission acceptance.
- Underground guide is nested in the existing collapsible Help & instructions disclosure.
