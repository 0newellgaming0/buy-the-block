# FS25 Settings entry and Marketplace stacked-card consistency · 1.2.75

## Scope
- FS25 Companion is a dedicated Settings destination reached from a linked Settings card. It is no longer a top-level navigation tab. The page retains import/export, linked farm profile, and integration-boundary information and provides a return link to Settings.
- Machinery and Implements catalog listings use the compact vertically stacked image-linked card pattern already used by other Marketplace directories. Large multi-column image cards are removed from this listing renderer.
- Specialty & Limited Inventory listings use the same stacked linked-card pattern. Item and vehicle cards open their individual profile pages; specialty item purchase controls live on the item profile and use Bus Tokens rather than appearing inline in the listing.

## Regression coverage
- tests/settings-fs25-marketplace-cards.test.js checks the Settings-only entry, return navigation, stacked Machinery and Specialty card markup, profile links, and dedicated specialty purchase action.

## Classification and asset guardrails
Production factories remain businesses/production facilities, not machinery or equipment listings. Existing industrial-facility ownership and machinery purchase rules remain intact. Existing supplied image paths are retained; no original assets or icons are replaced.
