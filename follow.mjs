// Keeps the site up to date with the renderer. The Follow workflow runs this after each wait, the Site workflow in every run.
//   node follow.mjs           start the Site workflow when the renderer has newer guides and games
//   node follow.mjs --next    start the next round of the Follow workflow
//   node follow.mjs --start   start a round only when none is under way
// Both workflows use the token that GitHub gives to a run. There is no stored key.
import {execFileSync} from 'node:child_process';
import {setTimeout as wait} from 'node:timers/promises';

const pause = 3 * 60 * 60 * 1000;
// Says whether to build, and why. A build that failed is not repeated in every round, only after a pause or for newer games.
export function decide({newest, made, live, runs, now = Date.now()}) {
  if (!newest) return [false, 'The renderer has no finished games.'];
  if (!live) return [false, 'The site did not say which games it has.'];
  if (newest === live) return [false, `The site has the newest games, ${newest.slice(0, 8)}.`];
  if (runs.some(run => run.status !== 'completed')) return [false, 'The Site workflow is at work already.'];
  const last = runs.find(run => run.conclusion === 'success' || run.conclusion === 'failure' || run.conclusion === 'timed_out');
  if (last && last.conclusion !== 'success' && Date.parse(last.created_at) > Date.parse(made) && now - Date.parse(last.created_at) < pause) return [false, `The last build of the site failed: ${last.html_url}. It is tried again three hours after it began.`];
  return [true, `The site has ${live.slice(0, 8)}, the renderer has ${newest.slice(0, 8)}.`];
}

const gh = (...args) => execFileSync('gh', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit']});
const repository = process.env.GITHUB_REPOSITORY;
const runs = file => JSON.parse(gh('api', `repos/${repository}/actions/workflows/${file}/runs?branch=main&per_page=20`)).workflow_runs.filter(run => run.event !== 'pull_request');
async function start(file) {
  // GitHub switches a workflow off after 60 days without a commit, and sometimes answers with a server error.
  for (const seconds of [10, 30, 60, 0]) {
    try { gh('api', '-X', 'PUT', `repos/${repository}/actions/workflows/${file}/enable`); gh('workflow', 'run', file, '--ref', 'main', '--repo', repository); return console.log('Started ' + file); }
    catch (error) { if (!seconds) throw error; await wait(seconds * 1000); }
  }
}

if (import.meta.main) {
  if (process.argv.includes('--next')) await start('follow.yml');
  else if (process.argv.includes('--start')) {
    if (runs('follow.yml').some(run => run.status !== 'completed')) console.log('A round is under way.');
    else await start('follow.yml');
  } else {
    const found = Object.fromEntries(execFileSync(process.execPath, ['get.mjs', '--find'], {encoding: 'utf8'}).trim().split('\n').map(line => line.split(/=(.*)/s)));
    const live = await fetch('https://raysynapse.com/build.json', {signal: AbortSignal.timeout(20_000)}).then(answer => answer.json()).then(build => build.renderer).catch(() => undefined);
    const [build, why] = decide({newest: found.commit, made: found.made, live, runs: runs('site.yml')});
    console.log('::notice::' + why);
    if (build) await start('site.yml');
  }
}
