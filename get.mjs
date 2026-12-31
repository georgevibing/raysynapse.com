// Fetches what the site is made from into raysynapse/: the renderer's repository at the newest commit whose browser games are
// finished, and those games. It needs Git and the GitHub CLI, signed in to any account.
//   node get.mjs          fetch them
//   node get.mjs --find   only print the commit and when its games were made, or nothing when there are no finished games
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, rmSync} from 'node:fs';

const renderer = 'georgevibing/raysynapse', folder = 'raysynapse';
const run = (command, ...args) => execFileSync(command, args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 2 ** 26});

// Only packages that the renderer's own main branch made. A fork may name its branch main too.
const {artifacts} = JSON.parse(run('gh', 'api', `repos/${renderer}/actions/artifacts?name=games&per_page=50`));
const newest = artifacts.filter(({expired, workflow_run: from}) => !expired && from?.head_branch === 'main' && from.head_repository_id === from.repository_id)
  .sort((a, b) => b.workflow_run.id - a.workflow_run.id)[0];
const {id, head_sha: commit} = newest?.workflow_run ?? {};

if (process.argv.includes('--find')) console.log(`commit=${commit ?? ''}\nmade=${newest?.created_at ?? ''}`);
else if (!commit) throw new Error(`${renderer} has no finished games yet. Every push to its main branch makes them.`);
else {
  const there = existsSync(folder + '/out/games/games.json') && JSON.parse(readFileSync(folder + '/out/games/games.json', 'utf8')).commit;
  if (there === commit) console.log('The newest games are here already: ' + commit.slice(0, 8));
  else {
    mkdirSync(folder, {recursive: true});
    if (!existsSync(folder + '/.git')) run('git', 'init', '-q', folder);
    run('git', '-C', folder, 'fetch', '-q', '--depth', '1', `https://github.com/${renderer}.git`, commit);
    run('git', '-C', folder, 'checkout', '-q', '--force', '--detach', commit);
    rmSync(folder + '/out/games', {recursive: true, force: true});
    run('gh', 'run', 'download', String(id), '-R', renderer, '-n', 'games', '-D', folder + '/out/games');
    const made = JSON.parse(readFileSync(folder + '/out/games/games.json', 'utf8')).commit;
    if (made !== commit) throw new Error(`The games are from ${made}, the guides from ${commit}.`);
    console.log('Fetched the guides and the games of ' + commit.slice(0, 8));
  }
}
