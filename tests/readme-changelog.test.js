import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');

test('README keeps version history out of the opening section', () => {
  const gettingStarted = readme.indexOf('## Getting Started');
  assert.ok(gettingStarted > 0, 'Getting Started section exists');
  const opening = readme.slice(0, gettingStarted);
  assert.doesNotMatch(opening, /^## (?:1\.2\.\d+|Uploaded asset gameplay integration)/m);
  assert.match(opening, new RegExp('^# BUY THE BLOCK ' + pkg.version + '$', 'm'));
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
  assert.equal(entries.length, 21, 'all 20 version entries are retained as individual disclosures');
  assert.doesNotMatch(changelog, /<details open>/, 'version history is collapsed by default');
  assert.equal((changelog.match(/<details>/g) || []).length, (changelog.match(/<\/details>/g) || []).length);
});
