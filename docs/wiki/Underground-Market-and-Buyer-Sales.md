# Underground Market and Buyer Sales

**Game version: 1.2.55**

The Underground system is a fictional game economy. Its progression combines level-, reputation- and crew-gated activities with a player-directed buyer and sale loop.

## The selling loop

1. Source unlocked fictional trade goods through the Street Market.
2. Choose **Find buyers** to generate three limited-time buyer leads.
3. Compare each buyer's requested good, quantity, district, unit quote, total payout, XP, reputation and heat.
4. Accept one order. Only one buyer order can be active at a time.
5. Carry the requested inventory quantity and complete the sale.
6. Receive the quoted cash, XP and reputation; heat increases as shown in the offer.

Cancelling an accepted order does not consume inventory. A sale cannot be completed without the exact requested stock. Buyer offers expire, and refreshing leads is unavailable while an order is active.

## Progression activities

After-hours favors, unlisted resale, backroom connections and crew assignments have different level, street-reputation, Energy/Stamina and crew requirements. The screen shows the unmet requirement before the player can commit. Higher-value activity also carries greater heat exposure.

Source of truth: `src/systems/underground.js`, `src/systems/underground-market.js`, `src/content/catalogs/underground-market.js`, `src/app.js`.
