# BUY THE BLOCK 1.2.60

## 1.2.60 crafting recipe pages, forestry directory and lumber-mill business

- Replaced the flat crafting recipe grid with vertically stacked category cards, dedicated category pages, and an individual detail page for every available recipe. Recipe pages show the output, crafting station, level requirement and consumed materials.
- Split Forestry into separate stacked Machinery and Assets directory cards. Each opens its own page, and individual forestry items retain their dedicated detail and purchase or installation actions.
- Moved the commercial Lumber Mill purchase into the Businesses catalog as Newell Lumber Mill. Buying the business activates the commercial lumber-processing line and retains passive business income; sawmills are no longer sold as forestry work equipment.
- Kept the Home Wood Planer in Home Upgrades under Woodworking & carpentry, with its existing home-based processing behavior.
- Added regression coverage for catalog navigation, lumber-mill business ownership and home-amenity classification. Existing supplied artwork and asset files remain unchanged.

## 1.2.59 location and building artwork consistency

- Reused the supplied bank and pharmacy storefront assets in their full destination pages, not only in Scope the Scene and business listings.
- Replaced generic system glyphs across Hit the Block destination cards with matching supplied business, industrial, forestry, environment and vehicle artwork.
- Updated remaining location-directory cards to use the appropriate supplied city, vehicle, education, housing and home-improvement images.
- Added regression coverage for image presence and cross-directory artwork consistency; original asset files remain unchanged.

**Build your life. Develop your skills. Earn your money. Own the block.**

## 1.2.58 salvaged-metal materials, page guides and icon integrity

- Replaced the single multi-image salvaged-metal bundle with three separately named, independently inventoried pallet materials, each using its own supplied image.
- Updated scavenging drops and crafting recipes to consume the correct distinct salvage material.
- Migrated existing saved generic scrap-metal quantities into the three new materials without losing item count.
- Moved authored Opportunities and Mission guides into the shared collapsible Help & instructions disclosure used by page workspaces.
- Added strict icon registration, complete navigation/page/system icon coverage tests and checks that randomized building artwork remains present.

## 1.2.57 commercial investment properties, buyer leads and street-network progression

Commercial investment properties now operate as passive rental-income assets, separately from installable arcade, ATM and food-pantry fixtures. Bank and hospital directory cards use their supplied storefront artwork. Underground buyer offers survive save normalization, and street-network activities plus progression missions consume tiered lab products from inventory.

## 1.2.56 home amenities, workshop stations and production inventory

Home amenities are now grouped into categorized building, furniture, gathering and workstation cards. Garage, utility-hut and storage-building cards use clean names and responsive action layouts. Inventory supplies, watering cans, crates, barrels, buckets and pallet goods are separated from installable property additions. Watering cans are reusable required equipment for greenhouse batches; mission contracts require appropriate crates, barrels, buckets or caged containers. Locked-container artwork is used for random loot events. Automotive workshops can produce palletized racing parts; food preparation remains its own crafting category, and carpentry recipes require a crafted and installed carpentry station.

BUY THE BLOCK is an offline-first, modular browser RPG where your decisions shape your character, finances, businesses, properties, crew, reputation, and future in a living city.

The game brings together career development, education, entrepreneurship, property ownership, vehicle customization, racing, exploration, underground markets, gang management, combat, missions, and criminal progression in one connected experience.

## 🎮 Play BUY THE BLOCK

**[LAUNCH BUY THE BLOCK](https://0newellgaming0.github.io/buy-the-block/)**

Open the game in a modern browser. For the best mobile experience, use Safari on iPhone or iPad, or install the game from your browser using the instructions below.

- [View the GitHub project](https://github.com/0newellgaming0/buy-the-block)
- [iPhone and iPad installation instructions](#iphone-and-ipad)
- [Save data and recovery](#save-data-and-offline-play)
- [Player instructions](#player-instructions)

> **Important:** The launch link requires the GitHub Pages site to be published and configured. If it does not open, the deployment may not yet be active.

---

## 1.2.54 forestry products, profile artwork and navigation

The sawmill now produces a firewood stack alongside finished planks and boards, using the supplied `store_firewoodStack01.png` for firewood and retaining `store_sawmill.png` for harvested logs. Board-stack and firewood-stack product artwork is explicitly non-installable. Player Profile sections now show supplied business, pharmacy, bank and business/residence imagery. Locations, City and Hit the Block use consistent page-level back navigation with a separately aligned arrow and label.

## 1.2.53 uploaded asset registry, Library and Wiki documentation

Version 1.2.53 completes registration of all 483 supplied PNG assets across the seven uploaded folders, including all 60 tools, furniture and auto-parts images. The supplied `store_toolBox.png` is registered as a workshop supply. The Newell Timber & Sawmill business uses the supplied `store_sawmillUS.png` building image, while `store_sawmill.png` is correctly used for harvested log artwork. The in-game Library now includes seeded asset-registry and Wiki publishing documentation, and the repository contains version-controlled Wiki pages with an automated publishing workflow.

## 1.2.52 gameplay persistence, property and forestry corrections

Version 1.2.52 adds an immediate save when player XP changes and saves again when the app is hidden or exits, reducing progress loss after accidental browser or phone navigation. Building and property navigation artwork uses the supplied building PNG assets, Home Operations displays the active residence artwork, and residential properties receive generated street addresses using the game's street-name content. The sawmill is treated as a business rather than a forestry site machine; broken-tree assets are removed from placeable forestry props for conversion into loot and crafting materials. Crafting card artwork is sized to its available image frame.

## 1.2.51 marketplace and inventory artwork consistency

Version 1.2.51 unifies the item, inventory, weapon, vehicle and specialty-market card structure. Specialty & Limited Inventory is now a separate Marketplace category instead of appearing under every category. Item artwork frames use square aspect ratios. Emoji-backed item artwork temporarily displays the supplied `store_woodenCrate04.png`; Packaging Supplies is mapped directly to that crate. Vehicle profile links now resolve standard and specialty vehicle definitions correctly.

The complete list of current catalog entries without a `store_` image mapping is in [the 1.2.51 store-image request list](docs/development/STORE_IMAGE_REQUEST_LIST_1.2.51.md). Existing non-store raster images are identified separately from entries that currently have no dedicated image. Send the replacement artwork using its item ID so the mapping can be updated without changing item identity or gameplay data.

## 1.2.50 image and location artwork correction

Version 1.2.50 corrects the low-resolution profile artwork regression from the 1.2.42 implementation. City and neighborhood cards now use the supplied full-size scene/building images, gang-spot cards use the supplied underground environment scene, and player/contact cards no longer enlarge tiny atlas cells as portraits. The source history, exact atlas downgrade, image mappings and regression checks are documented in [the 1.2.50 release notes](docs/releases/v1.2.50.md).

## Uploaded asset gameplay integration · 1.2.43

The current development branch connects the 437 manually uploaded gameplay assets to the game's existing catalogs and systems. Road vehicles are purchasable vehicle definitions; residential and commercial assets feed the property and business portfolios; uploaded tools and construction supplies enter inventory and crafting; forestry assets can be installed as visible site props; industrial assets can be installed at owned industrial businesses; and neighborhood props can be placed and interacted with in the city.

All source artwork is referenced in place. The asset registry and regression suite validate the exact repository paths, catalog membership, ownership actions, and world-placement behavior. Forestry timber-stand previews are composed from the supplied forestry PNG assets; Vehicle Studio continues to use its separate, dedicated WebP environment backgrounds. The two image systems are not interchangeable.

## Getting Started

<details open>
<summary><strong>First time playing</strong></summary>

1. Open the game using the Launch BUY THE BLOCK link above.
2. Allow the application to finish loading its local assets.
3. Create or configure your character when prompted by the game.
4. Explore the city and its available locations.
5. Visit the available activities to discover employment, education, businesses, markets, vehicles, missions, and other progression systems.
6. Use the in-game menus and system screens to manage your character and activities.
7. Keep your browser storage intact so your local progress remains available.

The game is designed to run its core gameplay locally in the browser. It does not require a dedicated server-side gameplay service.

</details>

<details>
<summary><strong>iPhone and iPad</strong></summary>

The recommended iOS launch method is Safari over HTTPS.

1. Open the game launch link in **Safari**.
2. Allow the game to load completely while connected to the internet.
3. Tap Safari's **Share** button.
4. Select **Add to Home Screen**.
5. Keep the web-app option enabled when it is offered.
6. Tap **Add**.
7. Launch BUY THE BLOCK using the new Home Screen icon.

The Home Screen installation provides a convenient app-like launch experience. The service worker can cache supported game modules and local assets after the first online visit.

**Do not open the standalone HTML file directly from the Files app and expect it to behave like the hosted game.** Files may display an HTML preview rather than running the application in Safari's full web-app context.

</details>

<details>
<summary><strong>Desktop and Android browsers</strong></summary>

Open the hosted game using a current browser with JavaScript and local browser storage enabled.

For an installed app-like experience, use the browser's available install or add-to-home-screen option when the hosted application supports it.

</details>

---

# Player Instructions

The following sections explain the gameplay systems and how they fit together. Expand a section to read about that part of the game.

<details>
<summary><strong>1. Character Development and Skills</strong></summary>

Your character is the center of the game's progression systems.

Character development connects to employment, education, business ownership, combat, racing, and other activities.

Character progression includes:

- Character creation and player profile information.
- Attributes and skill development.
- Employment-related growth.
- Education and qualification progression.
- Equipment and inventory interactions.
- Progression milestones and unlocks.
- Rewards and earned opportunities.

Your development choices influence the opportunities available to you throughout the city.

</details>

<details>
<summary><strong>2. Street Reputation and Heat Progression</strong></summary>

Street Reputation and Heat are separate progression systems that represent different aspects of underground activity.

Both systems use a structured rank-and-level progression:

- A minimum of **10 ranks** per system.
- **5 levels within each rank**.
- Skill-point rewards for level progression.
- Additional skill-point rewards for rank progression.

Street Reputation represents your standing and recognition within the underground world. Heat represents the attention and pressure generated by your activities.

Progression in these systems is part of the wider character-development and underground gameplay experience.

</details>

<details>
<summary><strong>3. City Exploration and Locations</strong></summary>

The city provides access to the game's activities, services, opportunities, and progression systems.

Locations include areas associated with:

- Housing and residential activity.
- Businesses and commercial activity.
- Education facilities.
- Hospitals and treatment.
- Markets and item trading.
- Underground and black-market activity.
- Racing and automotive gameplay.
- Horse racing.
- Scavenging and resource gathering.
- Labs and specialized activities.

Explore the available locations to discover the systems and opportunities they provide.

</details>

<details>
<summary><strong>4. Employment and Income</strong></summary>

Employment provides a structured way to earn money and develop your character.

Employment gameplay connects:

- Job catalogs and available positions.
- Job-specific progression.
- Attribute development through work.
- Career advancement.
- Education and qualification requirements.
- Income and financial progression.

Employment is one route toward financial stability and larger economic goals.

</details>

<details>
<summary><strong>5. Education and Skills</strong></summary>

The Education system includes categorized courses, prerequisites, study progression, and multi-course curricula.

Educational subject areas include:

- Chemistry and scientific research.
- Business administration.
- Automotive engineering.
- Real estate.
- Construction.
- Public safety.
- Wellness.
- Logistics.
- Digital commerce.

Education features include course catalogs, prerequisites, study sessions, degree programs, graduation rewards, and persistent education progress.

See the education documentation for curriculum and degree details.

</details>

<details>
<summary><strong>6. Businesses and Entrepreneurship</strong></summary>

Business ownership provides a progression path beyond traditional employment.

Business gameplay includes:

- Business opportunities and catalogs.
- Ownership and development.
- Business upgrades.
- Expansion.
- Commercial activity.
- Economic progression.

Developing businesses gives you another way to build income and expand your position in the city.

</details>

<details>
<summary><strong>7. Economy and Financial Progression</strong></summary>

The game's economy connects the player's income, spending, assets, and investments.

Economic activities include:

- Earning and spending money.
- Purchasing items and equipment.
- Acquiring vehicles.
- Investing in businesses.
- Improving properties.
- Participating in markets.
- Receiving mission and activity rewards.

Your financial decisions connect to other gameplay systems and influence your long-term progression.

</details>

<details>
<summary><strong>8. Property and Housing</strong></summary>

Property and housing provide another way to build assets and progress through the city.

Property-related gameplay connects to financial development, ownership, housing, and the wider economic simulation.

</details>

<details>
<summary><strong>9. Inventory and Item Market</strong></summary>

Inventory manages the items you collect and acquire.

The item market provides a dedicated destination for purchasing and trading available items.

Inventory capacity counts unique item types, not individual units. Quantities stack within each item type, so a capacity of 12 holds 12 distinct item types regardless of stack sizes.

Inventory gameplay includes:

- Item ownership and stackable quantities.
- Equipment management.
- Item acquisition.
- Market purchases.
- Equipment interactions.
- Progression-related item availability.

</details>

<details>
<summary><strong>10. Underground Economy and Black Market</strong></summary>

The underground economy provides activities separate from ordinary commercial gameplay.

Related systems include:

- Black-market activity.
- Underground markets.
- Criminal opportunities.
- Gang-related economic activity.
- Specialized item access.
- Connections to missions and district exploration.

</details>

<details>
<summary><strong>11. Gangs and Crew Management</strong></summary>

Gang progression connects your underground activities with crew development, equipment, vehicles, combat, and district activity.

Gang-related gameplay includes:

- Gang progression.
- Crew management.
- Gang equipment.
- Vehicle assignment.
- Gang missions.
- Combat encounters.
- Hospitalization and treatment.
- Connections to player progression.

</details>

<details>
<summary><strong>12. Combat and Gang Warfare</strong></summary>

Combat includes turn-based crew encounters and gang warfare mechanics.

Combat-related gameplay includes:

- Crew-based encounters.
- Turn-based combat resolution.
- Equipment and preparation.
- Gang combat progression.
- Hospitalization.
- Treatment and recovery.
- Equipment handling.
- Gang vehicle assignment.

Combat outcomes connect to the wider gang and world-progression systems.

</details>

<details>
<summary><strong>13. Missions and Opportunities</strong></summary>

Missions and opportunities provide structured activities throughout the game.

Activities connect to:

- Employment.
- Education.
- Business development.
- Gang activity.
- District exploration.
- Lab-output contracts.
- Resource gathering.
- Economic opportunities.

Check available activities and locations to discover opportunities.

</details>

<details>
<summary><strong>14. Vehicles and Automotive Gameplay</strong></summary>

Vehicles are part of transportation, ownership, racing, customization, and player progression.

Vehicle gameplay includes:

- Vehicle catalogs.
- Vehicle ownership and purchases.
- Vehicle progression.
- Performance attributes.
- Cargo capacity.
- Customization.
- Racing integration.

Catalog vehicles, generated progression vehicles, new purchases, and legacy owned vehicles have a minimum cargo capacity of 10.

</details>

<details>
<summary><strong>15. Vehicle Customization Studio</strong></summary>

Vehicle Studio provides a customization experience for owned vehicles, with a sample garage for inspection and experimentation.

The current customization experience uses a **2D renderer**.

Supported customization areas include:

- Paint and body appearance.
- Wheels.
- Body kits.
- Spoilers.
- Decals.

The sample garage allows inspection and experimentation. Saving builds and ownership-related actions depend on vehicle ownership and progression unlocks.

**Future 3D support:** The project also retains a vehicle-model asset structure and manifest for future GLB/glTF integration. These are development components and should not be confused with the currently completed 2D customization renderer.

</details>

<details>
<summary><strong>16. Racing and Driver Career</strong></summary>

Racing connects vehicle ownership, performance, driver progression, workshop upgrades, and race history.

Racing-related gameplay includes:

- Racing activities.
- Driver career progression.
- Vehicle performance improvements.
- Performance workshop upgrades.
- Vehicle build management.
- Race history and performance snapshots.

Workshop parts have individual tiers and performance effects. Aggregate limits help prevent excessive performance stacking, and the workshop previews projected performance changes before purchase.

</details>

<details>
<summary><strong>17. Horse Racing</strong></summary>

Horse racing is a separate gameplay area with its own activity and city-location context. It is distinct from automotive racing.

</details>

<details>
<summary><strong>18. Scavenging and Resource Gathering</strong></summary>

Scavenging connects exploration, district searches, item acquisition, and resource progression.

Related gameplay includes:

- District loot searches.
- Resource-related activities.
- Inventory and item acquisition.
- Mission connections.
- District and world progression.

</details>

<details>
<summary><strong>19. NPCs, World Progression, and Relationships</strong></summary>

The game architecture includes systems for coordinating NPC-related behavior and wider world progression.

These systems connect to player development, employment, gang interactions, district activity, missions, resources, and relationships.

</details>

<details>
<summary><strong>20. Difficulty and Game Settings</strong></summary>

The game includes dedicated settings and difficulty systems. These provide configuration boundaries for supported player preferences and game behavior.

Use the in-game settings interface to access available options.

</details>

---

# Save Data and Offline Play

<details open>
<summary><strong>How saves work</strong></summary>

BUY THE BLOCK is designed around local browser persistence.

Player progression and gameplay state are stored in the browser rather than requiring a remote gameplay account or server.

The persistence system includes:

- Browser localStorage persistence.
- IndexedDB save mirroring.
- Previous-save snapshot support.
- JSON save export.
- Save migration for older supported schemas.

The current save format is schema 12 and supports migration from schema 11 and older supported saves.

**Your save belongs to the browser and application origin where you played.** Opening the game on another device, browser profile, or different website address does not automatically transfer the existing save.

</details>

<details>
<summary><strong>Protecting and transferring your save</strong></summary>

Before changing devices, clearing browser data, or moving to another application address:

1. Open the game's Settings.
2. Use the available save-export function.
3. Save the exported JSON file somewhere safe.
4. Open BUY THE BLOCK on the destination device or browser.
5. Use the available save-import function to restore your progress.

Do not clear browser storage unless you have a backup of your save.

</details>

<details>
<summary><strong>Playing offline</strong></summary>

The hosted application uses a service worker to cache supported application modules and local assets.

For offline play:

1. Open the hosted game while connected to the internet.
2. Allow the application and its assets to load.
3. Allow the service worker to complete its initial caching.
4. Reopen the game after the initial visit to test offline availability.

Offline availability depends on the assets having been cached successfully. Some browser or hosting behaviors may still require an internet connection.

</details>

---

# Help and Troubleshooting

If item or interface artwork appears blank after an update, close the installed web app, reopen the hosted game while online, and allow the service worker to refresh its cached assets. Do not clear browser storage unless you have exported a save backup. Original catalog and branding images are retained; newly added gameplay artwork uses the repository's WebP image standard.

<details>
<summary><strong>The game does not load</strong></summary>

- Confirm that you are using the hosted HTTPS launch link.
- Refresh the page.
- Check that JavaScript is enabled.
- Confirm that your browser is not blocking local site storage.
- On iPhone or iPad, use Safari rather than opening the standalone HTML file in Files.
- If the hosted page is unavailable, check whether the GitHub Pages deployment has been published.

</details>

<details>
<summary><strong>My save is missing</strong></summary>

- Check that you are using the same browser and browser profile.
- Check that you are using the same game URL and origin.
- Confirm that browser storage has not been cleared.
- Restore a previously exported JSON save if available.

</details>

<details>
<summary><strong>The installed Home Screen version is outdated</strong></summary>

Connect to the internet and reopen the hosted application so the browser can check for updated application files. If necessary, close and reopen the installed web app.

</details>

---

# Project and Development Information

The following sections are intended for contributors and developers rather than ordinary players.

<details>
<summary><strong>Application architecture</strong></summary>

The full project contains the modular game, gameplay systems, structured content catalogs, local assets, wiki, automated tests, build scripts, and generated standalone build.

Major source areas include:

| Directory or file | Purpose |
|---|---|
| `assets/` | Local application and vehicle assets |
| `src/app.js` | Application entry point and interface integration |
| `src/content/catalogs/` | Structured gameplay content |
| `src/core/` | Shared state, constants, persistence, and action handling |
| `src/systems/` | Modular gameplay systems |
| `wiki/` | Player-facing game documentation |
| `docs/` | System, development, and deployment documentation |
| `scripts/` | Build and validation utilities |
| `github-pages/` | Static GitHub Pages deployment payload |

</details>

<details>
<summary><strong>Run locally</strong></summary>

Use a local HTTP server from the project root:

```bash
python -m http.server 8000
```

Open:

```text
http://localhost:8000/
```

A local HTTP origin supports the browser features needed by the hosted application, including service-worker-capable behavior on localhost.

</details>

<details>
<summary><strong>Run verification</strong></summary>

Run the available automated checks:

```bash
npm test
npm run verify
```

The verification pipeline covers gameplay systems, standalone build generation, source parity, interaction smoke behavior, wiki validation, and service-worker generation.

Automated tests do not replace physical testing in iOS Safari and other target browsers.

</details>

<details>
<summary><strong>Deploy to GitHub Pages</strong></summary>

The project includes a separate `github-pages/` directory containing the static deployment payload.

To publish:

1. Open the GitHub repository.
2. Upload the **contents** of `github-pages/` to the repository root or the repository's `docs/` directory.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**.
5. Select the branch containing the uploaded files.
6. Select `/ (root)` or `/docs`, depending on where the files were uploaded.
7. Save the configuration.
8. Wait for GitHub Pages to publish the site.
9. Open the published HTTPS address and test the game.

GitHub Pages does not allow selecting an arbitrary `github-pages/` folder directly as the branch source. Upload its contents to the repository root or `/docs`.

</details>

<details>
<summary><strong>Documentation references</strong></summary>

Additional technical documentation is included in the source tree:

- `docs/IOS_SAFARI_LAUNCH_AND_VALIDATION.md`
- `docs/EDUCATION_DEGREES_AND_CURRICULUM_1.2.41.md`
- `docs/WORLD_PROGRESSION_GANG_COMBAT_CITY_LOOT_1.2.41.md`
- `docs/GITHUB_PAGES_DEPLOYMENT_README.md`
- `docs/library/vehicles/ADDING_3D_VEHICLE_MODELS.md`
- `scripts/blender/README.md`

</details>

---

## About BUY THE BLOCK

BUY THE BLOCK is an interconnected browser RPG built around character development, economic progression, exploration, ownership, and underground activity.

Build your character. Develop your reputation. Manage your heat. Grow your crew. Expand your businesses. Customize your vehicles. Compete across the city.

**Your choices determine how you build your block.**

## Development workspace deliverable

Every successful main-branch Pages release also publishes a downloadable `buy-the-block-development-workspace` artifact in the same GitHub Actions run. It contains the complete editable source and development documentation, a standalone HTML entry point with its local runtime assets, and the exact `github-pages/` directory built and deployed by that release. The artifact is retained for 30 days and includes a manifest identifying the source commit and verifying HTML parity.


### Configurable forestry scene artwork

Forestry scene backgrounds are configured in `src/systems/forestry-preview.js`. Add your own WebP artwork under `assets/environments/forestry/` using the documented filenames, then paste its relative path into the Forestry preview's **Adjust scene image** field. The default paths are intentionally blank so the app does not request missing assets before you add them. You can also edit each scene's `focalX`, `focalY`, and `zoom` values to set initial framing. The preview uses a high-DPI canvas and never stretches the source image.
