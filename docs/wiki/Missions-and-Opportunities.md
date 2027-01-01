# Missions and Opportunities

**Game version: 1.2.55**

Missions remain part of Hustle & Opportunity. They are not a separate top-level Missions tab.

## Mission contract loop

Mission cards show the requester, category, risk, cash reward, XP, heat and time. Expand **Open full mission briefing** before accepting to review the ordered objectives, location, suggested supply, weather, risk and mitigation.

1. Review the requester and full contract briefing.
2. Accept one active mission.
3. Start each timed objective in sequence and complete it only after its timer finishes.
4. Claim the final reward and build category mastery.

The in-game guide card explains these steps. Resource indicators retain emoji cues for cash, XP, heat and time; stamina uses the lightning indicator.

## Take Opportunity

Every opportunity has its own visible icon and displays its category, risk, level requirement, entry cost, stamina and hunger cost, reward range and possible setback before commitment. A successful attempt advances that opportunity's mastery. Mastery thresholds are 1, 3, 6, 9 and 15 completions; Level 5 grants the documented permanent 10% payout and XP bonus for that opportunity. Failed attempts still apply the listed resource costs and setback.

Source of truth: `src/systems/hustle.js`, `src/systems/missions.js`, `src/content/catalogs/opportunities.js`, `src/app.js`.
