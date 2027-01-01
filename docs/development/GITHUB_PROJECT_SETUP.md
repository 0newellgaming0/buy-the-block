# BUY THE BLOCK — GitHub Projects setup

The Project automation creates or reuses **BUY THE BLOCK — Development & Quality**, adds custom fields and labels, synchronizes issues and pull requests, updates QA state from associated workflow runs, and generates paginated progress reports.

## One-time credential setup

Create a fine-grained personal access token authorized for the repository and repository owner's Projects. Grant:

- Repository Contents: Read
- Repository Issues: Read and write
- Pull requests: Read
- Projects: Read and write

Add it as repository Actions secret `BTB_PROJECTS_TOKEN`. Never put the token in source files, commits, workflow output, or chat. Optionally set repository variable `BTB_PROJECT_TITLE`; the default title is used otherwise.

Then run **Actions → BUY THE BLOCK — GitHub Project Bootstrap → Run workflow**. Copy the Project number from the successful run log and add repository Actions variable `BTB_PROJECT_NUMBER`. Issue/PR synchronization and the weekly progress report then become active.

## Managed fields

Development Phase, Priority, Work Type, Game System, Player Impact, QA State, and Release Target. The built-in GitHub Project Status field is not overwritten.

## Recommended views

1. Development Roadmap — Roadmap grouped by Release Target.
2. Active Development — In Progress, In Review, or Integration.
3. Player Grievances — Bugs and player-impact records.
4. QA & Verification — Verification, failing QA, or manual verification.
5. Blocked Work — Development Phase is Blocked.
6. Release Readiness — filter by candidate Release Target.
7. Regression Watchlist — regression labels and bug work type.

Views are configured in the Project UI; bootstrap creates fields and labels without replacing existing views.

## Lifecycle policy

New issues enter Triage; open pull requests enter In Review; merged pull requests enter Complete; closed unmerged work enters Closed. QA pass/fail changes QA State only and never declares feature completion.
