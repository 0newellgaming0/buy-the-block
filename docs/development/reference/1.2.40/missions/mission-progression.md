# Mission Progression, Objectives & Mastery

**System:** Missions & Hustle
**Status:** Reference
**Tags:** missions, hustle

## Summary

Defines assignment stages, timing, difficulty, repeat mastery and rewards.

## Purpose

Design and implementation reference for missions & hustle.

## Progression instructions

Missions remain integrated into Hustle & Opportunity; do not add a standalone Missions tab. Keep all 19 briefing formats distinct, including the dedicated delivery sentence and plural (s) handling. Assignments use two, three or four category-specific objectives according to repeat difficulty. Mastery thresholds remain 1, 3, 6, 9 and 15 completions. Level 5 rewards remain category-specific. Three-assignment chains escalate challenge and rewards.

## Document content

# Mission Progression, Objectives & Mastery

## System
Missions & Hustle

## Purpose
Defines assignment stages, timing, difficulty, repeat mastery and rewards.

## Current design direction
Missions remain integrated into Hustle & Opportunity; do not add a standalone Missions tab. Keep all 19 briefing formats distinct, including the dedicated delivery sentence and plural (s) handling. Assignments use two, three or four category-specific objectives according to repeat difficulty. Mastery thresholds remain 1, 3, 6, 9 and 15 completions. Level 5 rewards remain category-specific. Three-assignment chains escalate challenge and rewards.

## Implementation notes
Keep this document aligned with the editable modular source. Distinguish existing behavior from proposed additions. Do not claim a feature is implemented until its source logic, interface and tests are present.

## Acceptance criteria & validation

Timers are real-time, persisted and bounded to the existing 1–5 minute assignment duration. The player cannot complete an objective or collect a final reward early. Story resolution, mission completion and category mastery are separate records.


## Take the Block opportunity mastery
Each individual Take the Block opportunity tracks its own successful-completion mastery in the persistent mission mastery map under opportunity:<opportunity-id>. Five levels unlock at 1, 3, 6, 9 and 15 successful completions. Failed attempts do not advance mastery. Level 5 permanently grants +10% payout and +10% XP for future successful runs of that specific opportunity. This track is independent from the 19 Hustle assignment categories and does not satisfy mission-category boss prerequisites.


## Staged objective resource charge (1.2.31)
The staged Neighborhood Mission flow is separate from the Take the Block opportunity board. Each objective start costs 3 Stamina; the final reward claim costs 8 Stamina. Accepting a mission and waiting for a started objective timer to finish are free. Failed preconditions, early completion attempts and duplicate claims must not deduct Stamina.
