# Theme reset and Business Portfolio profile isolation · 1.2.76

## Theme reset
The Settings → Interface & accessibility section exposes **Reset theme to defaults**. The action restores only the visual theme preferences from `DEFAULT_SETTINGS`:
- `fontScale`
- `colorVision`
- `themeColor`

It persists the updated settings and rerenders the interface so the CSS custom properties and accessibility palette are immediately restored. It deliberately does not reset gameplay preferences, save data, or career progress.

## Neighborhood Corner Store profile isolation
The Business Portfolio now contains only the business directory and its dedicated profile host. The permanently featured Neighborhood Corner Store card and its legacy operations block were removed from the shared portfolio layout.

The Corner Store remains a normal `BUSINESS_LISTINGS` entry. Selecting that listing routes to `renderCornerStoreProfile()`; other business listings render their own dedicated profile in the shared profile host. The general render loop refreshes the Corner Store only while its own profile ID is active.

Legacy store DOM updates are guarded because the old always-visible portfolio elements no longer exist. This avoids null-reference errors while preserving the existing dedicated Corner Store purchase and management flow.

## Regression coverage
`tests/theme-reset-business-profile-isolation.test.js` verifies default values, reset persistence/rerender behavior, absence of the permanently featured Corner Store block, dedicated profile routing, and safe handling of removed legacy DOM hosts.
