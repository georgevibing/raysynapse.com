import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {marked} from 'marked';
import {highlight, languages, parts} from './highlight.mjs';
import {pair, snippet, twins} from './snippet.mjs';
import {color} from '../../tokens.mjs';
import {contrast} from '../../light.mjs';
import {code} from '../../../paths.mjs';

const plain = html => html.replace(/<\/?span[^>]*>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const kinds = (code, language) => parts(code, language).filter(([kind]) => kind).map(([kind, text]) => kind + ' ' + text);

test('every code block of the renderer reads exactly as it was written', () => {
  const files = execFileSync('git', ['-C', code(), 'ls-files', '-z', '*.md'], {encoding: 'utf8'}).split('\0').filter(Boolean);
  const seen = new Set();
  let blocks = 0;
  for (const file of files) marked.walkTokens(marked.lexer(readFileSync(code(file), 'utf8')), token => {
    if (token.type !== 'code') return;
    const language = (token.lang ?? '').split(/\s/)[0], html = highlight(token.text, language);
    assert.equal(plain(html), token.text, file);
    // Nothing but our own spans may be markup.
    assert.doesNotMatch(html.replace(/<span class="[a-z]">|<\/span>/g, ''), /[<>]/, file);
    if (language) seen.add(language);
    blocks++;
  });
  assert.ok(blocks > 900);
  for (const language of seen) assert.ok(languages[language], `${language} needs a name over its block`);
});

test('code that looks like markup stays text', () => {
  for (const language of ['cpp', 'html', 'sh', 'text', undefined]) {
    const code = '<script>alert("&lt;")</script> a && b < c > d';
    assert.equal(plain(highlight(code, language)), code);
    assert.doesNotMatch(highlight(code, language), /<script/);
  }
});

test('the marks fall where a reader expects them', () => {
  assert.deepEqual(kinds('#include <engine/stage.hpp>', 'cpp'), ['k #include', 's <engine/stage.hpp>']);
  assert.deepEqual(kinds('const float a = .5f; // half', 'cpp'), ['k const', 't float', 'n .5f', 'm ;', 'c // half']);
  assert.deepEqual(kinds('stage.draw(scene)', 'cpp'), ['f draw', 'm (', 'm )']);
  assert.deepEqual(kinds('./dev check --all --json', 'sh'), ['k ./dev', 'o --all', 'o --json']);
  assert.deepEqual(kinds('cd game && ./dev', 'sh'), ['k cd', 'm &&', 'k ./dev']);
  assert.deepEqual(kinds('cmake -S . \\\n  -B out', 'sh'), ['k cmake', 'o -S', 'o -B']);
  assert.deepEqual(kinds('$env:DISTRICT = "dusk"', 'powershell'), ['o $env:DISTRICT', 's "dusk"']);
  assert.deepEqual(kinds('{"ok": true}', 'json'), ['m {', 'v "ok"', 'n true', 'm }']);
  assert.deepEqual(kinds('+new\n-old\n same', 'diff'), ['i +new', 'd -old']);
});

test('a long line of anything is read quickly', () => {
  const started = performance.now();
  for (const language of ['cpp', 'ts', 'sh', 'powershell', 'html', 'cmake']) highlight('a"\'`/*<'.repeat(1500), language);
  assert.ok(performance.now() - started < 4000);
});

test('every colour in a code block is readable on its ground in both themes', () => {
  const css = readFileSync(new URL('./snippet.css', import.meta.url), 'utf8');
  const used = new Set([...css.matchAll(/^\.code [^{]*\{[^}]*?color:var\(--([a-z]+)\)/gm)].map(match => match[1]).concat('ink'));
  assert.ok(used.has('signal') && used.has('quiet'));
  for (const theme of [0, 1]) for (const name of used)
    assert.ok(contrast(color[name][theme], color.raised[theme]) >= 4.5, `${name} in theme ${theme}`);
});

test('only a shell and a Windows block with nothing between them become one choice', () => {
  const blocks = source => pair(marked.lexer(source)).filter(token => token.type === 'code');
  const sh = '```sh\n./dev new game\n```\n', ps = '```powershell\n.\\dev.cmd new game\n```\n';
  for (const source of [sh + ps, sh + '\n' + ps, ps + '\n' + sh]) {
    const [one, ...rest] = blocks(source);
    assert.equal(rest.length, 0);
    assert.deepEqual(one.twins.map(token => token.lang), ['sh', 'powershell']);
    const html = twins(one.twins);
    // Each block keeps its own box, because Copy takes the first code in the nearest one.
    assert.equal(html.match(/class="snippet[^"]* box"/g).length, 2);
    assert.match(html, /<legend/);
  }
  for (const source of [sh + '\nOn Windows:\n\n' + ps, sh + '\n' + sh, ps + '\n```cpp\nint a;\n```\n'])
    assert.ok(blocks(source).every(token => !token.twins));
});

test('a file name after the language stands over the block', () => {
  assert.match(snippet('int a;', 'cpp game.cpp'), /<span class="file">game\.cpp<\/span>/);
  assert.match(snippet('int a;', 'cpp <b>'), /&lt;b&gt;/);
  assert.match(snippet('./dev', 'sh'), /snippet one box/);
});
