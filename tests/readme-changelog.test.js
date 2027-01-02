import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
const packageVersion=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;

const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');

test('README keeps version history out of the opening section', () => {
  const gettingStarted = readme.indexOf('## Getting Started');
  assert.ok(gettingStarted > 0, 'Getting Started section exists');
  const opening = readme.slice(0, gettingStarted);
  assert.doesNotMatch(opening, /^## (?:1\.2\.\d+|Uploaded asset gameplay integration)/m);
  assert.match(opening, new RegExp('^# BUY THE BLOCK '+packageVersion+'
  assert.match(opening, /BUY THE BLOCK is an offline-first/);
});

test('all README changelog entries are inside collapsed version disclosures', () => {
  const changelogStart = readme.indexOf('## Changelog');
  const developmentStart = readme.indexOf('## Development workspace deliverable');
  assert.ok(changelogStart > readme.indexOf('## About BUY THE BLOCK'));
  assert.ok(developmentStart > changelogStart);
  const changelog = readme.slice(changelogStart, developmentStart);
  assert.match(changelog, /<details>\s*<summary><strong>Version history<\/strong><\/summary>/);
  const entries = [...changelog.matchAll(/<details>\s*<summary><strong>(?:1\.2\.\d+|Uploaded asset gameplay integration)/g)];
  assert.equal(entries.length, 20, 'all 19 version entries are retained as individual disclosures');
  assert.doesNotMatch(changelog, /<details open>/, 'version history is collapsed by default');
  assert.equal((changelog.match(/<details>/g) || []).length, (changelog.match(/<\/details>/g) || []).length);
});
,'m'));
  assert.match(opening, /BUY THE BLOCK is an offline-first/);
});

test('all README changelog entries are inside collapsed version disclosures', () => {
  const changelogStart = readme.indexOf('## Changelog');
  const developmentStart = readme.indexOf('## Development workspace deliverable');
  assert.ok(changelogStart > readme.indexOf('## About BUY THE BLOCK'));
  assert.ok(developmentStart > changelogStart);
  const changelog = readme.slice(changelogStart, developmentStart);
  assert.match(changelog, /<details>\s*<summary><strong>Version history<\/strong><\/summary>/);
  const entries = [...changelog.matchAll(/<details>\s*<summary><strong>(?:1\.2\.\d+|Uploaded asset gameplay integration)/g)];
  assert.equal(entries.length, 19, 'all 18 version entries are retained as individual disclosures');
  assert.doesNotMatch(changelog, /<details open>/, 'version history is collapsed by default');
  assert.equal((changelog.match(/<details>/g) || []).length, (changelog.match(/<\/details>/g) || []).length);
});
