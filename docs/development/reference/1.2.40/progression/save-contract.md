# Save Data, Compatibility & Migrations

**System:** Progression, Story & Saves
**Status:** Reference
**Tags:** progression, story, saves

## Summary

Defines persistence, schema evolution and regression protection.

## Purpose

Design and implementation reference for progression, story & saves.

## Progression instructions

The save schema is versioned and normalized. New optional library documents are stored in their own local document-library workspace key, separate from the career save. Do not reset player progress to introduce documentation tools. Every new gameplay field requires defaults and migration tests.

## Document content

# Save Data, Compatibility & Migrations

## System
Progression, Story & Saves

## Purpose
Defines persistence, schema evolution and regression protection.

## Current design direction
The save schema is versioned and normalized. New optional library documents are stored in their own local document-library workspace key, separate from the career save. Do not reset player progress to introduce documentation tools. Every new gameplay field requires defaults and migration tests.

## Implementation notes
Keep this document aligned with the editable modular source. Distinguish existing behavior from proposed additions. Do not claim a feature is implemented until its source logic, interface and tests are present.

## Acceptance criteria & validation

Older saves preserve balances, progression, missions, assets, relationships, vehicles and gang state. Reset-save behavior must be explicit and must not silently delete the separately stored document library.
