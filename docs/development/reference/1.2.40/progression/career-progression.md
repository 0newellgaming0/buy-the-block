# Career Progression & Milestones

**System:** Progression, Story & Saves
**Status:** Reference
**Tags:** progression, story, saves

## Summary

Defines how independent progression tracks contribute to the overall career.

## Purpose

Design and implementation reference for progression, story & saves.

## Progression instructions

The career combines level and XP, mission mastery, working skills, physical attributes, employment, assets, social networks, district access and gang campaign control. Each subsystem retains its own counters and unlock rules. Career milestones may reference multiple tracks without collapsing them.

## Document content

# Career Progression & Milestones

## System
Progression, Story & Saves

## Purpose
Defines how independent progression tracks contribute to the overall career.

## Current design direction
The career combines level and XP, mission mastery, working skills, physical attributes, employment, assets, social networks, district access and gang campaign control. Each subsystem retains its own counters and unlock rules. Career milestones may reference multiple tracks without collapsing them.

## Implementation notes
Keep this document aligned with the editable modular source. Distinguish existing behavior from proposed additions. Do not claim a feature is implemented until its source logic, interface and tests are present.

## Acceptance criteria & validation

Milestone gates are enforced in action logic. UI labels reflect the exact saved values. Rewards and unlocks are applied once and recorded.
