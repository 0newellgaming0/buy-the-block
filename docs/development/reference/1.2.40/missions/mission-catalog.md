# Mission Catalog & Content Pack

**System:** Missions & Hustle
**Status:** Reference
**Tags:** missions, hustle

## Summary

Tracks canonical mission source content, categories, tasks, supplies and complications.

## Purpose

Design and implementation reference for missions & hustle.

## Progression instructions

The Hustle First content pack is the canonical source for mission hooks, tasks, supplies, complications and related content. Preserve source IDs and provenance. Normalize content into usable records without replacing the 19 player-facing category-specific sentence formats. Mission generation should draw dynamically from the full pack rather than a small hand-authored subset.

## Document content

# Mission Catalog & Content Pack

## System
Missions & Hustle

## Purpose
Tracks canonical mission source content, categories, tasks, supplies and complications.

## Current design direction
The Hustle First content pack is the canonical source for mission hooks, tasks, supplies, complications and related content. Preserve source IDs and provenance. Normalize content into usable records without replacing the 19 player-facing category-specific sentence formats. Mission generation should draw dynamically from the full pack rather than a small hand-authored subset.

## Implementation notes
Keep this document aligned with the editable modular source. Distinguish existing behavior from proposed additions. Do not claim a feature is implemented until its source logic, interface and tests are present.

## Acceptance criteria & validation

Validate source-ID coverage, required fields, category links and duplicate keys. Missing or malformed content should be repaired in the catalog pipeline, not silently discarded or merely reported.
