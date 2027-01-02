# Forestry and Lumber

**Game version: 1.2.67**

Forestry gameplay is implemented in `src/systems/forestry.js`, with uploaded scene artwork in `src/systems/forestry-preview.js` and source assets in `assets/forestry-lumber/`.

- `store_sawmill.png`: stack of logs; use as logs/product artwork.
- `store_sawmillAS.png` and `store_sawmillUS.png`: forestry sawmill building variants; these are distinct from the commercial Newell Lumber Mill business-card image.
- `store_boardStack01.png`, `store_boardStack02.png`, `store_boardStack03.png`: board stacks.
- `store_firewoodStack01.png` and `store_firewoodStack_PREFAB.png`: firewood stacks.
- `store_albuttFrontloaderLogFork.png` and `store_wheelLoaderLogFork.png`: log-handling equipment.

## Current lumber-mill and help presentation

- The Newell Lumber Mill business card uses `assets/commercial-property-business-locations/store_carpentry.png`.
- The Home Wood Planer uses `assets/forestry-lumber/store_tableSaw_PREFAB.png` on the Home Upgrades item and category presentation.
- Recent harvests is a collapsed disclosure on both the timber-stand directory and individual timber-stand pages.
- Forestry help and Lumber processing help are separate collapsed disclosures. Timber stand cards remain stacked location links. Every work machine uses the same Work equipment card, price, level gate, purchase action and owned state in Items Market → Machinery & Work Equipment, regardless of whether its source artwork is in machinery, forestry-lumber or industrial-construction.


Do not use a building image as a log product or a stack image as a building. Keep every supplied asset at its original path. Machinery is not a separate forestry product class: forestry machines are ordinary work-equipment listings in the shared marketplace.
