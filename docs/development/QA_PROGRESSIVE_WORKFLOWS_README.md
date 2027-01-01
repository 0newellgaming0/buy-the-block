# QA Progressive Workflows 1.3.0 — BUY THE BLOCK 1.2.43

This additive integration contributes 20 GitHub Actions workflows, four GitHub Projects automation workflows, two issue templates, Project/QA scripts, documentation, and regression tests. All new workflows use the `btb-` prefix; existing workflows and gameplay source are preserved.

The six focused QA groups run executable repository tests. They cover economy/progression, accessibility/usability, performance/soak, content/assets, security/privacy, and deployment/recovery. The optional-suite runner still reports missing commands as `not-configured`, never as passing.

The 44 independently addressable system modules live in `projects/modules/*` and re-export the single canonical implementation under `src/systems`.

For GitHub Projects, add the owner-authorized `BTB_PROJECTS_TOKEN` Actions secret, run the Project Bootstrap workflow, then set the `BTB_PROJECT_NUMBER` Actions variable from the workflow log. See [Project setup](GITHUB_PROJECT_SETUP.md).
