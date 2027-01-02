# BUY THE BLOCK — Game Design Document Addendum 1.2.68

## Marketplace catalogue interaction standard

### Player-facing presentation
Every categorized marketplace listing is presented as a vertically stacked linked card. The catalogue is a navigation surface, not a purchase form. A card contains the item's original artwork, name, category, price or ownership state, and level requirement. The full card is the activation target and opens the dedicated item profile.

### Dedicated item profile
The item profile is the authoritative purchase surface. It contains the detailed asset presentation, relevant stats and eligibility, quantity controls where supported, and the purchase action. Do not duplicate purchase buttons or quantity inputs in the catalogue list.

### Machinery & Work Equipment
Machinery listings use the same card component, spacing, one-column layout and dedicated-profile navigation as ordinary items and weapons. Work machinery remains purchasable by the player and stored in forestry equipment state. Industrial machinery remains purchasable only for eligible owned Industrial & Logistics facilities and is tracked against that facility. A common presentation must not collapse these distinct ownership rules.

### Responsive and accessibility requirements
- One column at all viewport widths; no auto-fit multi-column marketplace grids.
- Full-card keyboard-accessible button semantics with visible focus.
- Original uploaded artwork paths remain canonical; do not replace source assets to solve layout defects.
- Card copy wraps within its content column without horizontal overflow.
- Profile back navigation returns to the originating marketplace category.

### Out of scope
Timber-stand destination cards, residential amenities, commercial lumber businesses, and decorative building artwork are not machinery marketplace listings.
