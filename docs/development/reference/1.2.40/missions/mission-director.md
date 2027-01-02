# Mission Director & Career Uniqueness

**System:** Missions & Hustle
**Status:** Reference
**Tags:** missions, hustle

## Summary

Defines dynamic mission selection based on archetype, location, people and career history.

## Purpose

Design and implementation reference for missions & hustle.

## Progression instructions

The mission director selects from the full available content pool using player archetype, mission category, current district, time, risk, player progression, available supplies and active campaign context. People, mission keys and locations are persistent career identities. Avoid repeating a unique person, location or non-repeatable mission key during the same career; mastery repeats remain deliberately repeatable.

## Document content

# Mission Director & Career Uniqueness

## System
Missions & Hustle

## Purpose
Defines dynamic mission selection based on archetype, location, people and career history.

## Current design direction
The mission director selects from the full available content pool using player archetype, mission category, current district, time, risk, player progression, available supplies and active campaign context. People, mission keys and locations are persistent career identities. Avoid repeating a unique person, location or non-repeatable mission key during the same career; mastery repeats remain deliberately repeatable.

## Implementation notes
Keep this document aligned with the editable modular source. Distinguish existing behavior from proposed additions. Do not claim a feature is implemented until its source logic, interface and tests are present.

## Acceptance criteria & validation

Use weighted selection with explainable eligibility rules. Persist generated identities and selection history. Exhaustion should expand to valid unused source records rather than recycle a used identity without an explicit repeat rule.
