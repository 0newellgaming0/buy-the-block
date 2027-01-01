# Repository integration — QA Progressive Workflows 1.3.0

Target: `0newellgaming0/buy-the-block`, `main`, game version `1.2.43`, Node.js >=22.

This is an additive overlay. It contributes 20 new `btb-` GitHub Actions workflows (including four GitHub Projects automation workflows), issue and feature templates, QA/Project scripts, development and QA documentation, and regression/contract tests. Existing workflows and gameplay modules are retained.

The six optional QA groups each map to an executable npm test command: economy/progression, accessibility/usability, performance/soak, content/assets, security/privacy, and deployment/recovery. Missing scripts remain explicitly `not-configured`; they are never counted as passing.

The 44 gameplay module workspaces are registered under `projects/modules/*`. Each package re-exports one canonical `src/systems` implementation. The imported-assets module exposes a stable query interface over the existing uploaded-asset registry.

## GitHub Projects activation

The bootstrap and synchronization workflows require the owner-configured `BTB_PROJECTS_TOKEN` secret (repository Contents read, Issues read/write, Pull requests read, Projects read/write) and repository variable `BTB_PROJECT_NUMBER`. Run Actions → **BUY THE BLOCK — GitHub Project Bootstrap**, then set the variable to the Project number printed by the successful run. The token must never be committed or pasted into chat.

## Verification boundary

Repository commits and CI checks are not treated as evidence that gameplay features are complete. Feature register entries start at `not-assessed` and require explicit evidence before being marked verified. Hosted Actions checks on the final main SHA are the authoritative integration results.
