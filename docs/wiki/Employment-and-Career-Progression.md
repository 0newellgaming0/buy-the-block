# Employment and Career Progression

**Game version: 1.2.55**

Employment is a persistent career path tied to named businesses. Job cards use the exact supplied building image registered to the employer in the Business catalog. Current employers include Market Row Dairy, Newell Timber & Sawmill, Newell Community Bank, Newell Community Pharmacy, Newell Learning Center, Community Athletic Club, Rail Yards Contractors, Newell Applied Sciences and Uptown Property Group, alongside retail, café, logistics, repair and other local businesses.

## Working a shift

A shift is an active action. It consumes the Energy cost shown on the job card, reduces Hunger as defined by the position, pays shift wages and applies the job's immediate working-stat gains. Completed shifts award job points.

## Passive employment income and stat XP

While the player remains employed, the job accrues passive hourly income and passive Intelligence, Manual Labor and Endurance XP. Fractional amounts persist. Offline accrual is capped at 24 hours per accrual. Every 100 passive stat XP increases the matching working stat by one. Leaving employment ends that job's passive accrual.

## Promotions and career buffs

A player can be promoted through completed shift milestones or by reaching the next required level in any one of Intelligence, Manual Labor or Endurance. Every position offers three employer-specific buffs. Five job points unlock a buff that may improve shift pay, shift Energy cost, passive income or passive working-stat XP. Buffs belong to the active job and do not carry over after leaving that employer.

Source of truth: `src/content/catalogs/jobs.js`, `src/content/catalogs/businesses.js`, `src/systems/employment.js`, `tests/employment-underground-navigation.test.js`.
