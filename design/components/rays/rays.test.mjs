// The parts of the light that need no graphics card.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {fields, margin, numbers, pack, pouring, rim, way} from './rays.mjs';

test('the way round a box runs clockwise from the upper left corner', () => {
  assert.equal(way(400, 200, 100, 0), 100);
  assert.equal(way(400, 200, 400, 50), 450);
  assert.equal(way(400, 200, 300, 200), 700);
  assert.equal(way(400, 200, 0, 150), 1050);
  // A point inside counts for the nearest side, and one outside for the nearest point of the box.
  assert.equal(way(400, 200, 390, 120), 520);
  assert.equal(way(400, 200, 100, -80), 100);
  assert.equal(way(400, 200, 900, 50), 450);
});

test('the script and the shaders agree on every number', () => {
  let at = 0;
  for (const [name, count] of fields) {
    assert.ok([1, 2, 4].includes(count), name);
    assert.equal(at % count, 0, `${name} starts where WGSL does not expect it`);
    at += count;
  }
  assert.equal(numbers, at);
  assert.equal(numbers % 4, 0, 'a uniform buffer is a multiple of 16 bytes');
  const packed = pack({size: [3, 4], box: [5, 6, 7, 8], paper: true});
  assert.equal(packed.length, numbers);
  assert.deepEqual([...packed.slice(0, 8)], [3, 4, 0, 0, 5, 6, 7, 8]);
  assert.equal(packed[fields.slice(0, fields.findIndex(([name]) => name === 'paper')).reduce((sum, [, count]) => sum + count, 0)], 1);
  const text = readFileSync(new URL('rays.client.mjs', import.meta.url), 'utf8'), names = new Set(fields.map(([name]) => name));
  for (const [, values] of text.matchAll(/(?:sky|surface)\.draw\([^{]*\{([\s\S]*?)\}\);\n/g)) for (const [, name] of values.matchAll(/(?:^|[,{]\s*)([a-z]+):/g)) assert.ok(names.has(name), `the shaders know no ${name}`);
});

test('a shader has a fixed number of steps and stays inside its canvas', () => {
  for (const code of [pouring, rim]) {
    assert.doesNotMatch(code, /\b(?:while|loop)\b/);
    for (const [head] of code.matchAll(/for \([^)]*\)/g)) assert.match(head, /^for \(var i = 0; i < (?:\d|1\d); i\+\+\)$/);
  }
  assert.ok(margin >= 48 && margin <= 96);
  assert.match(rim, new RegExp(`away > ${margin - 1}\\.`));
});
