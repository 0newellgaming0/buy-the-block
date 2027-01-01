# Employment, Underground and Mission Engagement — 1.2.62

## Employment model

Employment is a persistent career state. Each catalog job identifies its named employer, supplied business-building image, shift wage, passive hourly income, Energy cost, working-stat XP rates, immediate shift gains, entry requirements and three job-specific perks.

While employed, elapsed time accrues passive income and passive Intelligence, Manual Labor and Endurance XP. Offline accrual is capped at 24 hours per update. Each 100 passive XP increases its associated stat by one. Shifts remain an active action and consume Energy. Promotions use the higher of shift-count progression and the highest of the three working-stat milestones.

Job points are earned from shifts and spent on one of the active position's three buffs. Buffs are stored on the active job and currently modify shift pay, shift Energy consumption, passive income and passive stat XP. Leaving a job preserves earned stats and unspent job points; active job buffs end with the job.

## Business career artwork

All employment cards use existing repository artwork. Dairy uses `store_milkBar.png`, sawmill uses the dedicated `store_sawmillUS.png` building image, banking uses `store_bank.png`, bakery uses `store_bakery.png`, auto service uses `store_carRepair.png`, logistics uses `store_warehouseShop.png`, and pharmacy uses `store_pharmacy.png`. No generated replacement art is used.

## Underground buyer and sales loop

The Underground page now provides a player-directed selling loop using fictional trade goods. Find buyers generates three time-limited offers. Each offer specifies a good, quantity, district, quoted unit and total price, XP, reputation and heat. Accepting reserves one order. Completing it requires the requested inventory quantity and consumes that stock; the player receives the quote and progression rewards. Cancelling does not consume inventory. The screen explains sourcing, buyer selection, fulfillment and heat management.

## Mission engagement

Mission offers expose a briefing before acceptance, including the objective sequence, operational context, scaled cargo quantity and transport requirements. The Neighborhood Missions hub is navigation-only: seven stacked cards open dedicated pages for Active Mission, Mission Board, Story Chapters & Rivalries, Mission-Type Mastery, Completed Missions, Reward Records and Mission Guide. Mission content remains on its corresponding destination page. The in-game guide explains the four-step gameplay loop: review, accept, complete each timed objective, and claim rewards/mastery. Cash, XP, heat, stamina and time retain their emoji resource cues.

Delivery, bulk-order, restock and logistics quantities increase with player level. Higher-volume contracts enforce an appropriate owned road vehicle class and sufficient cargo capacity. The vehicle marketplace offers a Steel Drop-Deck Utility Trailer with 240 additional cargo capacity; sufficiently large logistics loads require both the appropriate truck and the owned trailer. Requirements are validated at acceptance and completion.

## Navigation

Static HTML back buttons and generated app back buttons use a dedicated `.subpage-back-row` containing a `.subpage-back-button`. The arrow is a fixed-width `.back-arrow` span separate from the label. This keeps back controls out of section-heading flex layouts and aligns them consistently across dedicated pages.
