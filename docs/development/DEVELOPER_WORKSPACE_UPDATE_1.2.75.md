# Developer workspace update · 1.2.75

This workspace carries the FS25 Companion Settings destination and Marketplace stacked-card corrections from request PR #85.

- FS25 Companion is reached from a linked Settings card and returns to Settings.
- Machinery and Implements catalog entries use the shared compact stacked image-link presentation and retain dedicated profile purchase handling.
- Specialty items and vehicles use compact stacked profile links; specialty item Bus Token purchase controls are on the dedicated item profile.
- Regression tests were updated to assert the new layout and preserve the factory-versus-machinery classification boundary.

Validation is performed by the developer-workspace packaging workflow and the request-specific PR checks. Do not treat the workspace as release-ready until both the full test suite and browser smoke tests pass.
