// Opens every page of the built site in Chromium, at desktop and at phone size, and fails on anything a reader or a rule would
// object to. site.test.mjs reads the files. This looks at what a browser makes of them.
//   node check.mjs                 all pages
//   node check.mjs --gpu           the same, and the landing page must have a WebGPU adapter that is real hardware
//   node check.mjs --control       plants three faults into every page and passes only when each of them is found everywhere
//   node check.mjs --shots folder  also keeps a few pictures
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync, readFileSync} from 'node:fs';
import {availableParallelism} from 'node:os';
import {parseArgs} from 'node:util';
import {chromium} from 'playwright-core';
import {code} from './paths.mjs';
import {site} from './layout.mjs';

const {values: options} = parseArgs({options: {gpu: {type: 'boolean'}, control: {type: 'boolean'}, shots: {type: 'string'}, browser: {type: 'string'}}});
const output = 'out/site', sizes = [{width: 1440, height: 900}, {width: 390, height: 844, hasTouch: true, isMobile: true, deviceScaleFactor: 2}];
const pages = ['', ...[...readFileSync(output + '/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].slice(site.length)).filter(page => page.startsWith('docs/'))];
const faults = `<img src="https://example.com/planted.png" alt=""><script>throw new Error("planted")</script><div style="width:3000px;height:1px;background:red"></div>`;

const server = spawn(process.execPath, [code('tools/serve.mjs'), '0', output], {stdio: ['ignore', 'pipe', 'inherit']});
const base = String((await once(server.stdout, 'data'))[0]).trim();
const browser = await chromium.launch({...(options.browser ? {executablePath: options.browser} : {channel: 'chromium'}), args: ['--enable-unsafe-webgpu', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])]});

let adapter = 'none';
const profile = size => browser.newContext({viewport: {width: size.width, height: size.height}, hasTouch: size.hasTouch, isMobile: size.isMobile, deviceScaleFactor: size.deviceScaleFactor});
// A worker keeps one profile for each size. What a page leaves in it is a finding, and it is cleared before the next page.
async function open(path, size, context) {
  const problems = [], elsewhere = new Set();
  let page;
  try {
    page = await context.newPage();
    await page.route(url => /^(?:https?|wss?):$/.test(url.protocol) && url.origin !== new URL(base).origin, route => { elsewhere.add(route.request().url()); return route.abort(); });
    if (options.control) await page.route(base + path, async route => { const answer = await route.fetch(); await route.fulfill({response: answer, body: (await answer.text()).replace('</body>', faults + '</body>')}); });
    page.on('pageerror', error => problems.push('page error: ' + error.message));
    page.on('console', message => { if (message.type() === 'error' && !elsewhere.has(message.location().url)) problems.push('console: ' + message.text()); });
    await page.goto(base + path, {waitUntil: 'load', timeout: 60_000});
    await page.waitForTimeout(path ? 150 : 6000);
    const seen = await page.evaluate(() => ({h1: document.querySelectorAll('h1').length, over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      text: document.body.innerText.length, stored: Object.keys(localStorage)}));
    if (seen.stored.length) await page.evaluate(() => localStorage.clear());
    if (seen.h1 !== 1) problems.push(seen.h1 + ' h1');
    if (seen.over > 1) problems.push(seen.over + ' px wider than the screen');
    if (seen.text < 200) problems.push('only ' + seen.text + ' characters');
    if (seen.stored.length) problems.push('localStorage: ' + seen.stored.join(', '));
    const cookies = await context.cookies(); if (cookies.length) problems.push('cookies: ' + cookies.map(cookie => cookie.name).join(', ')), await context.clearCookies();
    if (!path) {
      const found = await page.evaluate(async () => { const gpu = await navigator.gpu?.requestAdapter(); return gpu ? {name: [gpu.info.vendor, gpu.info.architecture, gpu.info.description].filter(Boolean).join(' ') || 'unnamed', software: !!(gpu.info.isFallbackAdapter ?? gpu.isFallbackAdapter)} : null; });
      adapter = found ? found.name + (found.software ? ' (software)' : '') : 'none';
      if (options.gpu && (!found || found.software || /swiftshader|llvmpipe/i.test(found.name))) problems.push('no WebGPU adapter of real hardware: ' + adapter);
    }
    if (options.shots && ['', 'docs/', 'docs/start/', 'docs/fog/', 'docs/api-pipeline/'].includes(path)) await page.screenshot({path: `${options.shots}/${path.replaceAll('/', '-') || 'landing-'}${size.width}.png`});
  } catch (error) { problems.push('did not open: ' + error.message.split('\n')[0]); }
  for (const url of elsewhere) problems.push('asked another server: ' + url);
  await page?.close();
  return {path, width: size.width, problems};
}

if (options.shots) mkdirSync(options.shots, {recursive: true});
const rows = [], started = Date.now();
// The landing page draws light, so it gets the computer for itself.
for (const size of sizes) { const context = await profile(size); rows.push(await open('', size, context)); await context.close(); }
const waiting = pages.slice(1).flatMap(path => sizes.map(size => [path, size]));
await Promise.all(Array.from({length: Math.min(6, Math.max(2, availableParallelism() - 2))}, async () => {
  const contexts = new Map(); for (const size of sizes) contexts.set(size, await profile(size));
  while (waiting.length) { const [path, size] = waiting.shift(); rows.push(await open(path, size, contexts.get(size))); }
}));
await browser.close(); server.kill();

const missed = options.control ? rows.filter(({problems}) => !['asked another server: https://example.com/planted.png', 'page error: planted', 'px wider than the screen'].every(fault => problems.some(problem => problem.includes(fault)))) : [];
const bad = options.control ? missed : rows.filter(row => row.problems.length);
for (const {path, width, problems} of bad.slice(0, 40)) console.log(`/${path} at ${width}: ${options.control ? 'not all planted faults were found, only: ' : ''}${problems.join('; ')}`);
console.log(`${options.control ? 'Control: three faults planted into each. ' : ''}${pages.length} pages in ${sizes.length} sizes, ${rows.length} views, ${bad.length} ${options.control ? 'missed' : 'with problems'}. WebGPU adapter: ${adapter}. ${Math.round((Date.now() - started) / 1000)} s`);
process.exitCode = bad.length || rows.length !== pages.length * sizes.length ? 1 : 0;
