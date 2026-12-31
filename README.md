# BUY THE BLOCK 1.2.40 — GitHub Pages deployment

This directory is a complete, self-contained static web application. It contains the game entry point, every JavaScript module, all local images and other assets, the wiki, stylesheet, PWA manifest and generated service worker. It does not load runtime files from the parent source directory or from a CDN.

## Deploy with GitHub Pages

GitHub Pages' branch-based publishing supports the repository root or a directory named `/docs`; it does not let you select an arbitrary `/github-pages` source directory in that mode. This folder is deliberately packaged as a drag/drop deployment payload:

1. Create or open the GitHub repository.
2. Upload **the contents of this folder** (not the enclosing `github-pages` folder) into the repository root, or into a repository `docs/` folder.
3. Commit and push the files.
4. In Settings → Pages, select **Deploy from a branch**, choose the publishing branch, and select **/(root)** or **/docs** to match the upload location.
5. Wait for the Pages deployment, then open the HTTPS URL in Safari.

All application links and service-worker resources are relative, so the application supports both a user/repository root URL and a project-site subpath such as `https://USER.github.io/REPOSITORY/`.

## iOS launch

Open the published HTTPS URL in Safari. Confirm the game loads and its controls work. Use Share → Add to Home Screen and launch the Home Screen web app. Do not open the HTML file in Files/Quick Look; Quick Look is a document preview, not a game runtime.

The service worker caches the application shell and local resources after the first successful online visit. Saves use localStorage with an IndexedDB mirror on the same origin. Browser storage is origin/app-context scoped; export a JSON save backup before moving to another origin or device.

## Included deployment files

- `index.html`, `styles.css`: game entry point and interface.
- `src/`: all application modules and content catalogs.
- `assets/`: local game artwork and icons.
- `wiki/`: complete in-app knowledge base.
- `manifest.webmanifest`, `sw.js`: install metadata and offline cache.
- `404.html`: Pages-friendly not-found page.
