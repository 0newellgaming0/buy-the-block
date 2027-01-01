# Store Image Request — Version 1.2.53

## Status: supplied artwork found and registered

The previously reported missing-file request for `store_toolBox.png` was incorrect. The exact supplied file exists at `assets/tools-furniture-auto-parts/store_toolBox.png` and is now included in the complete registry and workshop/tool catalog. No replacement artwork is required.

## Store and forestry artwork role corrections

- `assets/forestry-lumber/store_sawmill.png` depicts a stack of logs. Use it for logs/log-stack product artwork, not for a sawmill building.
- `store_sawmillAS.png` and `store_sawmillUS.png` are sawmill building artwork variants. Newell Timber & Sawmill uses the US building image.
- Board stacks, firewood stacks, storage props, log-handling machinery and sawmill buildings remain separate asset roles.

## Registry coverage

| Uploaded directory | Files |
|---|---:|
| `road-vehicles` | 98 |
| `property-housing` | 97 |
| `commercial-property-business-locations` | 86 |
| `industrial-construction` | 63 |
| `tools-furniture-auto-parts` | 60 |
| `city-neighborhood-props` | 49 |
| `forestry-lumber` | 30 |
| **Total** | **483** |

Original filenames and source paths are preserved. Registration does not automatically turn every decorative prop into a purchasable inventory item; each asset is routed to its correct catalog or world-placement role.

## Regression expectations

- Verify every registered source path exists, with stable unique IDs and gameplay/world-asset routing.
- Verify the seven directory counts and total of 483.
- Verify the toolbox is registered and connected to the workshop/tool inventory catalog.
- Verify the sawmill building mapping does not use the stack-of-logs image.
- Do not add substitute SVGs or generated artwork.
