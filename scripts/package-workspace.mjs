import { createHash } from 'node:crypto';
import { access, cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import packageInfo from '../package.json' with { type: 'json' };

const root = process.cwd();
const version = packageInfo.version;
const output = resolve(process.env.BTB_WORKSPACE_OUTPUT || `artifacts/BUY_THE_BLOCK_${version}_DEVELOPMENT_WORKSPACE`);
const sourceOutput = join(output, 'source');
const standaloneOutput = join(output, 'standalone');
const pagesOutput = join(output, 'github-pages');
const excluded = new Set(['.git', 'node_modules', 'dist', 'artifacts', 'coverage']);
const runtime = ['index.html', '404.html', 'manifest.webmanifest', 'styles.css', 'sw.js', 'assets', 'src', 'wiki', 'docs/releases'];

async function copySourceTree() {
  await mkdir(sourceOutput, { recursive: true });
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if (excluded.has(entry.name) || entry.name === '.DS_Store') continue;
    await cp(join(root, entry.name), join(sourceOutput, entry.name), { recursive: true });
  }
}

async function countFiles(directory) {
  let count = 0;
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) count += await countFiles(path);
    else count++;
  }
  return count;
}

const sha256 = value => createHash('sha256').update(value).digest('hex');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await copySourceTree();

for (const path of runtime) {
  await access(join(root, path));
  await cp(join(root, path), join(standaloneOutput, path), { recursive: true });
}
await mkdir(pagesOutput, { recursive: true });
await cp(resolve(root, 'dist'), pagesOutput, { recursive: true });

const html = await readFile(join(root, 'index.html'));
const standaloneHtmlPath = join(standaloneOutput, `BUY_THE_BLOCK_${version}_STANDALONE.html`);
await writeFile(standaloneHtmlPath, html);
const pagesHtml = await readFile(join(pagesOutput, 'index.html'));
if (sha256(html) !== sha256(pagesHtml)) throw new Error('GitHub Pages HTML differs from the verified source HTML.');
if (sha256(html) !== sha256(await readFile(standaloneHtmlPath))) throw new Error('Standalone HTML does not match the verified source HTML.');

for (const directory of [standaloneOutput, pagesOutput]) {
  const worker = await readFile(join(directory, 'sw.js'), 'utf8');
  const cache = worker.match(/const CACHE_NAME='([^']+)'/);
  const precache = worker.match(/const PRECACHE_URLS=(\[[\s\S]*?\]);/);
  if (!cache?.[1]?.startsWith(`buy-the-block-${version}-shell-v`) || !precache) {
    throw new Error(`Invalid or mismatched service-worker metadata in ${directory}.`);
  }
  for (const path of JSON.parse(precache[1])) {
    try { await access(join(directory, path)); }
    catch { throw new Error(`Workspace payload is missing precached asset ${path} in ${directory}.`); }
  }
  if (!(await access(join(directory, '.nojekyll')).then(() => true).catch(() => false)) && directory === pagesOutput) {
    throw new Error('GitHub Pages workspace is missing .nojekyll.');
  }
}

const sourceFiles = await countFiles(sourceOutput);
const standaloneFiles = await countFiles(standaloneOutput);
const pagesFiles = await countFiles(pagesOutput);
const manifest = {
  application: 'BUY THE BLOCK',
  version,
  sourceCommit: process.env.GITHUB_SHA || null,
  generatedAt: new Date().toISOString(),
  directories: {
    source: { path: 'source/', files: sourceFiles },
    standalone: { path: 'standalone/', files: standaloneFiles, entry: `BUY_THE_BLOCK_${version}_STANDALONE.html` },
    githubPages: { path: 'github-pages/', files: pagesFiles }
  },
  sourceHtmlSha256: sha256(html),
  pagesHtmlSha256: sha256(pagesHtml),
  standaloneHtmlSha256: sha256(await readFile(standaloneHtmlPath))
};
await writeFile(join(output, 'DELIVERY-MANIFEST.json'), JSON.stringify(manifest, null, 2) + String.fromCharCode(10));
await writeFile(join(output, 'README.md'), `# BUY THE BLOCK ${version} — Development Workspace

This package is generated from the verified Git commit recorded in \`DELIVERY-MANIFEST.json\`.

## Contents

- \`source/\` — complete editable repository source, development documents, player wiki, tests, scripts, workflows, catalogs and original assets.
- \`standalone/BUY_THE_BLOCK_${version}_STANDALONE.html\` — standalone HTML entry point, accompanied by its local \`assets/\`, \`src/\`, \`wiki/\`, \`docs/releases/\`, stylesheet, manifest and service worker.
- \`github-pages/\` — complete static GitHub Pages payload copied from the exact \`dist/\` build that passed release verification.
- \`DELIVERY-MANIFEST.json\` — version, source commit, file counts and HTML SHA-256 parity checks.

## Run the standalone app

The standalone HTML uses local ES modules and local assets. Serve the \`standalone/\` directory over localhost rather than opening the HTML as a \`file://\` URL:

\`\`\`sh
cd standalone
python -m http.server 8000
\`\`\`

Open \`http://localhost:8000/BUY_THE_BLOCK_${version}_STANDALONE.html\`.

## GitHub Pages

The \`github-pages/\` directory is the exact static deployment payload. It is already published by the automated Pages release workflow; this copy is provided for independent backup, inspection and drag/drop deployment.

The source, standalone entry point and Pages build are kept as separate deliverables so changes can be inspected and validated against the same commit.
`);
console.log(JSON.stringify({ output, version, sourceFiles, standaloneFiles, pagesFiles, sourceHtmlSha256: manifest.sourceHtmlSha256, pagesHtmlSha256: manifest.pagesHtmlSha256 }, null, 2));
