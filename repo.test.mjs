// Keeps the front page of this repository true: its links, its commands and what an open source project needs.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {test} from 'node:test';
import {own} from './paths.mjs';

const read = file => readFileSync(own(file), 'utf8');
const tracked = execFileSync('git', ['-C', own('.'), 'ls-files', '-co', '--exclude-standard', '-z'], {encoding: 'utf8'}).split('\0').filter(Boolean);

test('every local link and picture in the Markdown files exists', () => {
  const missing = [];
  for (const file of tracked.filter(file => file.endsWith('.md'))) {
    const text = read(file).replace(/^```[^]*?^```/gm, '');
    for (const [, a, b] of text.matchAll(/\]\(([^)\s]+)\)|\b(?:src|href)="([^"]+)"/g)) {
      const target = (a ?? b).split('#')[0];
      if (target && !/^[a-z]+:/i.test(target) && !existsSync(own(join(dirname(file), target)))) missing.push(file + ' -> ' + target);
    }
  }
  assert.deepEqual(missing, []);
});

test('the README leads to the site and to the renderer, and its commands exist', () => {
  const readme = read('README.md'), {scripts, license} = JSON.parse(read('package.json'));
  for (const address of ['https://github.com/georgevibing/raysynapse"', 'https://github.com/georgevibing/raysynapse#quick-start', 'https://raysynapse.com/docs/']) assert.ok(readme.includes(address), address);
  for (const [, command] of readme.matchAll(/^(?:[A-Z_]+=\S+ )?pnpm ([a-z]+)$/gm)) assert.ok(scripts[command], 'package.json has no script called ' + command);
  for (const [picture] of readme.matchAll(/<img\b[^>]*>/g)) assert.match(picture, /alt="[^"]+"/);
  assert.equal(license, 'MIT');
  assert.match(read('LICENSE'), /^MIT License/);
});

test('a contributor finds the rules, the conduct, the private report and the forms', () => {
  for (const file of ['AGENTS.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'SECURITY.md', 'NOTICES.md', '.github/PULL_REQUEST_TEMPLATE.md', '.github/ISSUE_TEMPLATE/bug.yml', '.github/ISSUE_TEMPLATE/idea.yml'])
    assert.ok(tracked.includes(file), file);
  assert.match(read('SECURITY.md'), /raysynapse\.com\/security\/advisories\/new/);
  // The car in Salt Flats asks for its author to be named wherever its picture is.
  assert.match(read('NOTICES.md'), /Eric Chadwick[^\n]+CC BY 4\.0/);
});

test('pnpm leaves every script name to us', () => {
  // `pnpm get` printed the settings of pnpm and never ran the script that had this name.
  const {scripts, packageManager} = JSON.parse(read('package.json')), folder = mkdtempSync(join(tmpdir(), 'names-'));
  try {
    writeFileSync(join(folder, 'package.json'), JSON.stringify({name: 'names', private: true, packageManager, scripts: Object.fromEntries(Object.keys(scripts).map(name => [name, 'node -p 6*7']))}));
    for (const name of Object.keys(scripts)) assert.match(execFileSync('pnpm', [name], {cwd: folder, encoding: 'utf8', shell: process.platform === 'win32'}), /^42$/m, `pnpm ${name} runs a command of pnpm. Give the script another name.`);
  } finally { rmSync(folder, {recursive: true, force: true}); }
});
