# Story Chapters, Rivalries & History

**System:** Progression, Story & Saves
**Status:** Reference
**Tags:** progression, story, saves

## Summary

Defines narrative progression separate from ordinary mission completion.

## Purpose

Design and implementation reference for progression, story & saves.

## Progression instructions

Story chapters and rivalries are separate from ordinary Hustle assignments. Completing a mission must never mark a story chapter complete. A resolved chapter is recorded as a chapter resolution and does not alter mission category mastery.

## Document content

# Story Chapters, Rivalries & History

## System
Progression, Story & Saves

## Purpose
Defines narrative progression separate from ordinary mission completion.

## Current design direction
Story chapters and rivalries are separate from ordinary Hustle assignments. Completing a mission must never mark a story chapter complete. A resolved chapter is recorded as a chapter resolution and does not alter mission category mastery.

## Implementation notes
Keep this document aligned with the editable modular source. Distinguish existing behavior from proposed additions. Do not claim a feature is implemented until its source logic, interface and tests are present.

## Acceptance criteria & validation

Story state, chapter history and rivalry records persist independently. Chapter prerequisites and rewards are validated before resolution.
