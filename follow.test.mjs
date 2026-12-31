// When does the site build itself again? Without this it went on showing old guides, or tried a broken build all day.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {decide} from './follow.mjs';
import {own} from './paths.mjs';

const now = Date.parse('2027-01-01T12:00:00Z'), ago = hours => new Date(now - hours * 3_600_000).toISOString();
const run = (conclusion, hours) => ({status: conclusion ? 'completed' : 'in_progress', conclusion, created_at: ago(hours), html_url: 'https://github.com/'});
const ask = given => decide({newest: 'b'.repeat(40), made: ago(1), live: 'a'.repeat(40), runs: [run('success', 5)], now, ...given})[0];

test('new games of the renderer start a build, and nothing else does', () => {
  assert.equal(ask({}), true);
  assert.equal(ask({runs: []}), true);
  assert.equal(ask({live: 'b'.repeat(40)}), false, 'the site has them already');
  assert.equal(ask({newest: ''}), false, 'there are no games');
  assert.equal(ask({live: undefined}), false, 'the site did not answer');
  assert.equal(ask({runs: [run(null, 0), run('success', 5)]}), false, 'a build is running');
});

test('a failed build rests for three hours unless there are newer games', () => {
  assert.equal(ask({runs: [run('failure', .5)]}), false);
  assert.equal(ask({runs: [run('cancelled', .1), run('failure', .5)]}), false, 'a cancelled run says nothing');
  assert.equal(ask({made: ago(5), runs: [run('failure', 4)]}), true, 'the pause is over');
  assert.equal(ask({made: ago(.2), runs: [run('failure', .5)]}), true, 'these games were never tried');
});

test('one round starts the next, also after an error, and every Site run restarts them', () => {
  const follow = readFileSync(own('.github/workflows/follow.yml'), 'utf8'), site = readFileSync(own('.github/workflows/site.yml'), 'utf8');
  assert.match(follow, /environment: wait\n/);
  assert.match(follow, /if: always\(\)\n[^]*node follow\.mjs --next/);
  assert.match(follow, /cancel-in-progress: false/);
  assert.match(site, /node follow\.mjs --start/);
  assert.doesNotMatch(follow + site, /secrets\./, 'the workflows need no stored key');
});
