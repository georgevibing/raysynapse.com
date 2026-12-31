// The rules of the design system that a machine can hold. AGENTS.md, "One look" and "Motion has a reason".
import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {test} from 'node:test';
import {sheets, stylesheet} from './bundle.mjs';
import {contrast, expose, hex, lamp, ramp, steps, wgsl} from './light.mjs';
import {bend, color, css, time} from './tokens.mjs';

const here = new URL('./', import.meta.url), read = path => readFileSync(new URL(path, here), 'utf8');
const themes = ['light', 'dark'];
const folders = readdirSync(new URL('components', here), {withFileTypes: true}).filter(entry => entry.isDirectory()).map(entry => entry.name);
const files = folder => readdirSync(new URL('components/' + folder, here));
const plain = text => text.replace(/\/\*[\s\S]*?\*\//g, '');
const styles = [['base.css', read('base.css')], ...folders.filter(name => files(name).includes(name + '.css')).map(name => [name, read(`components/${name}/${name}.css`)]),
  ...readdirSync(new URL('pages', here)).filter(file => file.endsWith('.css')).map(file => ['pages/' + file, read('pages/' + file)])].map(([name, text]) => [name, plain(text)]);
const grey = value => { const v = value.slice(1), full = v.length < 6 ? [...v].map(c => c + c).join('') : v; return full.slice(0, 2) === full.slice(2, 4) && full.slice(2, 4) === full.slice(4, 6); };

test('the page is plain black and white, and its greys carry no hue', () => {
  assert.deepEqual(color.ground.slice(0, 2), ['#ffffff', '#000000']);
  for (const name of ['ground', 'raised', 'lifted', 'ink', 'quiet', 'edge', 'line', 'wire'].filter(name => color[name]))
    themes.forEach((theme, i) => assert.ok(grey(color[name][i]), `--${name} is ${color[name][i]} in the ${theme} theme, which has a hue`));
});

test('text, controls and light keep their contrast in both themes', () => {
  const promises = [['ink', 'ground', 7], ['ink', 'raised', 7], ['ink', 'lifted', 7], ['quiet', 'ground', 7], ['quiet', 'raised', 4.5], ['quiet', 'lifted', 4.5],
    ['signal', 'ground', 4.5], ['signal', 'raised', 4.5], ['edge', 'ground', 3], ['edge', 'raised', 3], ['hot', 'ground', 3], ['ground', 'ink', 7]];
  for (const [front, back, least] of promises) themes.forEach((theme, i) => {
    const got = contrast(color[front][i], color[back][i]);
    assert.ok(got >= least, `--${front} on --${back} has ${got.toFixed(2)}:1 in the ${theme} theme and promises ${least}:1`);
  });
  // The measure itself, against known values.
  assert.equal(contrast('#000', '#fff').toFixed(2), '21.00');
  assert.equal(contrast('#767676', '#ffffff').toFixed(2), '4.54');
});

test('every light on the site comes from the one lamp', () => {
  assert.equal(steps.length, 9);
  assert.deepEqual(ramp, steps.map(stop => hex(expose(stop))));
  for (const name of ['signal', 'hot', 'glow']) for (const value of color[name].slice(0, 2)) assert.ok(ramp.includes(value), `--${name} ${value} is not a step of the lamp`);
  assert.ok(wgsl.includes(`vec3f(${lamp.join(', ')})`), 'the shader uses the numbers of the lamp');
  ramp.forEach((value, i) => assert.ok(css().includes(`--light-${i + 1}:${value};`)));
  // More light is never darker, faint light falls to black and bright light to white.
  const seen = [-12, ...steps, 9].map(stop => contrast(hex(expose(stop)), '#000000'));
  assert.ok(seen.every((value, i) => i === 0 || value >= seen[i - 1]));
  assert.ok(seen[0] < 1.01 && seen.at(-1) > 20.9);
  // A shader in a component takes its colour from here and has none of its own.
  for (const folder of folders) for (const file of files(folder).filter(file => file.endsWith('.mjs') && !file.includes('.stories.'))) {
    const text = read(`components/${folder}/${file}`);
    if (/@fragment\b/.test(text)) assert.match(text, /import \{[^}]*\bwgsl\b[^}]*\} from '(?:\.\.\/)+light\.mjs'/, `${folder}/${file} colours its light by itself`);
  }
});

test('both themes come from one list, and an old browser gets the black page', () => {
  const text = css();
  for (const [name, [paper, black]] of Object.entries(color)) assert.ok(text.includes(`--${name}:light-dark(${paper},${black});`), name);
  assert.match(text, /:root\{color-scheme:light dark;/);
  assert.match(text, /:root\[data-theme=light\]\{color-scheme:light\}/);
  assert.match(text, /:root\[data-theme=dark\],\.dark\{color-scheme:dark\}/);
  assert.match(text, /@supports not \(color:light-dark\(#fff,#000\)\)\{:root\{color-scheme:dark;--ground:#000000;/);
});

test('every component is built into a page and has a story', () => {
  const listed = Object.values(sheets).flat();
  assert.equal(new Set(listed).size, listed.length, 'a component is in one stylesheet only');
  for (const folder of folders) {
    const inside = files(folder);
    if (inside.includes(folder + '.css')) assert.ok(listed.includes(folder), `${folder}.css is in no row of bundle.mjs`);
    const stories = inside.filter(file => file.endsWith('.stories.mjs'));
    assert.ok(stories.length, `components/${folder} has no story`);
    for (const file of stories) assert.match(read(`components/${folder}/${file}`), /title: '(?:Foundations|Components|Landing|Guides)\/[A-Z][^']*'/, `${folder}/${file} belongs to one of the four groups`);
  }
  for (const name of listed) assert.ok(existsSync(new URL(`components/${name}/${name}.css`, here)), `bundle.mjs names ${name}, which has no stylesheet`);
});

// What lies over a picture stays dark in both themes, so black, white and greys may be written there. A mask has no colour.
const overPictures = ['viewport', 'card', 'compare', 'strip', 'flight', 'dialog', 'patch', 'features'];
test('a component takes its colours, type and corners from the tokens', () => {
  const problems = [];
  for (const [name, text] of styles) {
    for (const [, property, value] of text.replace(/@supports[^{]*/g, '').matchAll(/([\w-]+)\s*:\s*([^;{}]+)/g)) {
      const raw = value.match(/#[0-9a-f]{3,8}\b/gi) ?? [];
      if (/^(?:-webkit-)?mask/.test(property)) continue;
      for (const one of raw) if (!grey(one) || !overPictures.includes(name)) problems.push(`${name}: ${property}:${one}`);
      if (/\b(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\(/.test(value)) problems.push(`${name}: ${property}:${value.slice(0, 60)}`);
      if (property === 'font-family' && !/var\(--(?:sans|mono)\)|inherit/.test(value) && name !== 'base.css') problems.push(`${name}: font-family:${value}`);
      if (property === 'border-radius' && /\d/.test(value) && !/var\(--bend|^(?:50%|0|inherit|[1-5]px)(?:\s|$)|999px/.test(value)) problems.push(`${name}: border-radius:${value}`);
      if (/background-clip/.test(property) && /text/.test(value)) problems.push(`${name}: gradient text`);
    }
  }
  assert.deepEqual(problems, []);
  assert.deepEqual(Object.values(bend), ['14px', '10px', '6px', '50%']);
});

test('motion is short, answers a hovering pointer only and can be turned off', () => {
  const ms = Object.fromEntries(Object.entries(time).map(([name, value]) => [name, parseFloat(value)]));
  assert.ok(ms.press >= 80 && ms.press <= 160 && ms.quick <= 200 && ms.move <= 300 && ms.form <= 500 && ms.run <= 900, JSON.stringify(ms));
  const problems = [];
  for (const [name, text] of styles) {
    const rest = text.replace(/@media\(hover:hover\) and \(pointer:fine\)\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '');
    if (/:hover/.test(rest)) problems.push(name + ': hover outside the block for a pointer that hovers');
    if (/transition:\s*all|transition-property:\s*all/.test(text)) problems.push(name + ': transition of everything');
    if (/ease-in(?!-out)/.test(text)) problems.push(name + ': something eases in');
    // Only the insertion point of a terminal blinks, and it stops when the command has been typed.
    if (/\binfinite\b/.test(text) && name !== 'terminal') problems.push(name + ': an endless loop');
    // An outline may be left out only where the box around the control shows the focus instead. A dialog and the canvas of a world take the focus as a whole.
    for (const [, selector] of text.matchAll(/([^{}]+)\{[^{}]*outline:\s*(?:none|0)\b[^{}]*\}/g))
      if (!/^\s*dialog:focus$|canvas$/.test(selector) && !/:has\([^)]*:focus-visible\)\{[^}]*(?:outline:2px|border-color:var\(--signal\))/.test(text)) problems.push(`${name}: ${selector.trim()} hides the focus`);
  }
  assert.deepEqual(problems, []);
  assert.match(styles[0][1], /@media\(prefers-reduced-motion:reduce\)\{[\s\S]*animation-duration:0s!important[\s\S]*transition-duration:0s!important/);
  assert.match(styles[0][1], /:focus-visible\{outline:2px solid var\(--ink\)/);
});

test('nothing waits for the script unless the script is there', () => {
  for (const [name, text] of styles) for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    if (/data-synapse|data-reveal|:not\(\.lit\)/.test(selector) && /opacity:0(?![.\d])|visibility:hidden|scale[XY]?\(0\)/.test(body))
      assert.ok(selector.split(',').every(one => one.trim().startsWith('.js ')), `${name}: ${selector.trim()} hides something without the script`);
});

test('nothing plays when a guide opens', () => {
  const text = plain(stylesheet('docs'));
  for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    // The page for a wrong address is no guide and has nothing to read. A signal runs there once.
    if (/(?:^|;)animation:(?!none)/.test(body) && !/\.gone\b/.test(selector)) assert.match(body + selector, /animation-timeline|view-transition|\.(?:done|ran|open|now|flash)\b|:target/, `${selector.trim()} moves by itself`);
});
