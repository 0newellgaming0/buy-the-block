# Wiki Publishing Process

**Game version: 1.2.67**

Edit Wiki pages in the repository's `docs/wiki/` directory. Do not make undocumented manual-only Wiki edits. Keep `Home.md` and `_Sidebar.md` aligned with the page set.

The Publish GitHub Wiki workflow runs when Wiki source files change on `main`, and can also be started manually. It pushes Markdown pages to the repository's GitHub Wiki repository.

The workflow requires a repository Actions secret named `WIKI_PUBLISH_TOKEN`, authorized to write to this repository's Wiki. The standard `GITHUB_TOKEN` is not assumed to have Wiki-repository write access.

After a successful run, verify the public Wiki Home page and each changed page. If the Wiki repository is not initialized, the token is missing, or the push is rejected, treat publishing as failed. Do not report success based only on a source-code merge. Every gameplay or asset-registry change updates the matching in-game Library seed document and Wiki source page in the same request. The 1.2.55 employment, underground buyer-sale, mission and opportunity guides follow this rule. The Library uses new versioned seed document IDs so existing player-authored edits to older seeded documents are not overwritten.
