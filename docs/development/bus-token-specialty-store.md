# Bus Token Specialty Store

Bus Tokens are a separate premium in-game currency. Career milestones grant one token each; monthly promotional codes can grant additional tokens. Specialty listings live in \`src/systems/specialty-store.js\` and are independent from the standard cash marketplace.

## Adding listings

Add a record to \`SPECIALTY_ITEMS\` with a unique \`id\`, \`name\`, \`category\`, \`type\`, \`cost\`, \`level\`, and description. For inventory items, set \`type: 'item'\` and an existing \`itemId\` from the RPG item/weapon catalogs. For vehicles, set \`type: 'vehicle'\` and provide a complete \`vehicle\` record with unique ID, name, speed, attack, defense and capacity. The purchase action checks level, balance and duplicate vehicle ownership, then persists the purchase and wallet change in the normal save.

## Monthly promotions

The \`Monthly promotional code\` workflow runs on the first day of each month or manually. It creates one code in \`Mon.YYYY.RandomWord\` format, grants a configurable Bus Token reward, sets a month-end expiry, and opens a pull request. The game only accepts codes present in the shipped monthly promotion catalog; review and merge the generated PR to publish a code to offline players. Each code can be redeemed once per save.

## Economy safeguards

Bus Tokens are not interchangeable with cash. Purchases deduct tokens only after validation. Promo rewards and milestone awards are persisted in the save. Never place secrets or private redemption data in the client catalog; this workflow is designed for public, single-player promotional codes.
