# Player data protection contract

- Save data remains local/offline-first unless a player explicitly invokes a supported export or sharing action.
- Save imports must reject malformed JSON and unrelated payloads.
- Normalization must preserve known progress while supplying safe defaults for legacy partial saves.
- A failed candidate save must not overwrite the last known-good save.
- Secrets and API tokens belong only in GitHub Actions secrets, never in source, reports, or player saves.

Synthetic fixtures verify checksum and round-trip behavior; they do not replace browser tests of the production persistence adapter.
