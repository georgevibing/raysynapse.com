import {readdirSync} from 'node:fs';
import {data, header, head, foot, repo, release, site, version, worlds} from './layout.mjs';
import {actions, button, more} from './design/components/button/button.mjs';
import {install} from './design/components/tabs/tabs.mjs';
import {preload, viewport} from './design/components/viewport/viewport.mjs';
import {film, flight} from './design/components/flight/flight.mjs';
import {compare} from './design/components/compare/compare.mjs';
import {features} from './design/components/features/features.mjs';
import {strip} from './design/components/strip/strip.mjs';
import {terminal} from './design/components/terminal/terminal.mjs';
import {cards} from './design/components/card/card.mjs';
import {commands} from './design/components/command/command.mjs';

// The landing page. AGENTS.md fixes its sections, its order and its word budget.
// Every picture is a frame from a running player. Say more in a guide, not here.
const recipes = readdirSync('docs/recipes').filter(file => file.endsWith('.md') && file !== 'index.md').length;
const draws = [
  ['Light', 'A sun with soft shadows, hundreds of lamps, fog, reflections and bounce light.', 'docs/sun-shadows/', 'media/parts/light.webp', 'media/parts/light-off.webp'],
  ['Image', 'Automatic exposure, HDR screens, bloom and smooth edges.', 'docs/exposure/', 'media/parts/image.webp'],
  ['Materials', 'Metal, glass, cloth and skin. Write your own surfaces in Slang.', 'docs/shaders/', 'media/parts/materials.webp', 'media/parts/materials-off.webp'],
  ['Characters', 'Skeletons, blending and foot placement. Crowds on the GPU.', 'docs/animation-graph/', 'media/parts/characters.webp'],
  ['Worlds', 'Build levels in Blender. Add terrain, streaming and particles.', 'docs/levels/', 'media/parts/worlds.webp'],
  ['Game kit', 'Cameras, sound, text, keyboard, gamepads and touch, with live reload.', 'docs/starter/', 'media/parts/game-kit.webp'],
];
const screens = {
  before: {src: 'media/meridian-d3d12.webp', alt: 'A small robot walks toward a domed observatory, drawn by Direct3D 12 on Windows', label: 'Windows, Direct3D 12'},
  after: {src: 'media/meridian-webgpu.webp', alt: 'The same frame drawn by WebGPU in a browser', label: 'Browser, WebGPU'},
  label: 'Slide between the Windows frame and the browser frame', caption: 'Meridian uses only what every new game gets. Drag the line.'};
const meridian = {href: '?world=meridian', small: 'media/meridian-small.webp', large: 'media/meridian.webp',
  alt: 'Northern lights and a ringed planet above a glacial fjord', line: 'Blue Meridian. Drawn live in a browser tab. Fly through it.'};
// Real output of the command, shortened.
const player = (name, ms) => `    <u>"${name}"</u>:${name === 'web' ? '    ' : ''} { <span data-tie="frames"><u>"frames"</u>: 60</span>, <u>"medianMs"</u>: ${ms}, <span data-tie="problems"><u>"problems"</u>: []</span> }`;
const check = {command: './dev check --all --json', label: 'An agent checks a game on both players',
  lines: ['{', '  <u>"ok"</u>: <em>true</em>,', '  <u>"players"</u>: {', player('windows', 1.42) + ',', player('web', 2.15), '  },',
    '  <u>"comparison"</u>: { <u>"ok"</u>: <em>true</em>, <u>"percent"</u>: 0.0015 }', '}'],
  caption: 'One command builds both players, plays 60 frames in each and compares the pictures. Output shortened.'};
const plays = [
  ['?world=flats&amp;variant=film', 'media/flats-film.webp', 'A driver with a ponytail stands before a large, low sun. Its light catches the hair, and the clouds are out of focus', 'Salt Flats', 'Real lenses, soft focus and clean cuts. It plays live.', 'A film'],
  ['night-shift/?pipeline', 'media/night-shift-salute.png', 'A clockwork clerk salutes in a station hall as a night train leaves', 'Night Shift', 'Find the key. Clear the line. Catch the 23:07.', 'A game'],
  ['last-coal/?hearth&amp;scatter&amp;refraction&amp;water&amp;shore', 'media/last-coal.webp', 'A wood fire in an iron bowl, reflected in water between cobbles', 'The Last Coal', 'Fire, smoke and wet stone.', 'Experimental'],
  ['viewer/', 'media/viewer.webp', 'A rangefinder camera in the model viewer', 'Model viewer', 'Drop in your own model.', 'A tool'],
  ['tidal-relay/', 'media/tidal-relay.webp', 'A tug tows buoys past a lighthouse on a bright reef, seen from above', 'Tidal Relay', 'Tow the buoys home before the tide turns.', 'A game'],
];

// How a project gets RaySynapse, by language. The first language and the first way are chosen when the page opens.
// A new binding is one row here and its logo in layout.mjs. The C++ package is not in the central registries,
// so its commands bring the recipe of the release along. sdk.yml runs them as they stand here.
const clone = `git clone --depth 1 -b v${version} ${repo}`;
export const installs = [
  ['TypeScript', 'typescript', [
    ['npm', 'npm', ['npm install raysynapse'], 'TypeScript guide', 'docs/typescript/'],
  ]],
  ['C++', 'cplusplus', [
    ['vcpkg', 'vcpkg', [clone, 'vcpkg install raysynapse --overlay-ports=raysynapse/ports'], 'vcpkg guide', 'docs/distribution/#start-with-vcpkg'],
    ['Conan', 'conan', [clone, 'conan create raysynapse/packaging/conan -s compiler.cppstd=23 -c tools.cmake.cmaketoolchain:generator=Ninja --build=missing'], 'Conan guide', 'docs/distribution/#conan-2'],
  ]],
];

export function home(website = process.env.UMAMI_WEBSITE_ID || '') {
  if (website && !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(website)) throw new Error('Invalid Umami website ID');
 const about = 'RaySynapse is an open-source C++ renderer for real-time 3D games. Ship to Windows and WebGPU browsers, with native Vulkan on Windows, Linux and Android.';
 return head('RaySynapse: open-source C++ renderer for real-time 3D games', './', 'home', about, {path: '', extra:
  preload('media/') + `
<link rel="alternate" type="text/plain" href="llms.txt" title="RaySynapse for language models">
` + data([
  {'@type': 'WebSite', '@id': site + '#site', name: 'RaySynapse', url: site, description: about, inLanguage: 'en'},
  {'@type': 'SoftwareSourceCode', '@id': site + '#code', name: 'RaySynapse', description: about, url: site, codeRepository: repo,
   programmingLanguage: ['C++23', 'Slang'], runtimePlatform: ['Windows (Direct3D 12)', 'Web browsers (WebGPU)', 'Windows, Linux and Android (Vulkan)'], license: 'https://opensource.org/license/mit',
   version, image: site + 'media/share.jpg', keywords: 'renderer, real-time 3D, game rendering, C++23, WebGPU, Direct3D 12, Vulkan, Slang, glTF, AI agents'},
  {'@type': 'SoftwareApplication', '@id': site + '#app', name: 'RaySynapse', applicationCategory: 'DeveloperApplication', applicationSubCategory: '3D game renderer',
   operatingSystem: 'Windows, Web, Linux, Android', softwareVersion: version, url: site, downloadUrl: release, softwareHelp: site + 'docs/', isAccessibleForFree: true,
   offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD'}, license: 'https://opensource.org/license/mit', screenshot: site + 'media/share.jpg',
   featureList: ['Sun shadows, many lights, fog, reflections and indirect light', 'Automatic exposure, HDR output and bloom', 'Metal, glass, cloth and skin materials with custom Slang shaders',
    'Skeletal animation, blending and foot placement', 'Levels from Blender, terrain, streaming and particles', 'One C++ game for Windows Direct3D 12, browser WebGPU and native Vulkan', 'JSON tool output, error codes and llms.txt for AI agents']}
 ])}) + `
${header('./')}
<main id="main">
<section id="worlds" class="hero" aria-label="A frame drawn by RaySynapse">
<div class="pitch">
<h1 class="display">A renderer for real&#8209;time 3D&nbsp;games.</h1>
<p>RaySynapse is an open-source C++ renderer. Build for Windows, Linux and Android, or share your game with a link.</p>
${actions(button('Make a game', {href: 'docs/starter/', main: true}), button('Read the guides', {href: 'docs/'}))}
${install(installs)}
</div>
<div class="scene">
${viewport(worlds)}
</div>
</section>

<section class="screens" aria-labelledby="screens">
<div class="say"><h2 id="screens" class="display">One game. Two screens.</h2>
<p class="lead">Windows defaults to Direct3D 12. Browsers use WebGPU. RaySynapse supports <a href="docs/vulkan/">native Vulkan on Windows, Linux and Android</a>. Check <a href="docs/devices/#where-it-runs">device coverage</a>.</p>
${more('See how Meridian is built', 'docs/observatory/')}</div>
${compare(screens)}
</section>

<section class="draws" id="engine" aria-labelledby="draws">
<div class="title"><h2 id="draws" class="display">You keep the game. It draws the frame.</h2>
<p class="lead">Your loop, your physics, your art. Hand over a scene and a camera each frame.</p></div>
${features(draws)}
${more('Every feature, with its cost and its limits', 'docs/features/')}
</section>

<section class="strip" aria-label="Blue Meridian">
${strip(meridian)}
</section>

<section class="agents" id="agents" aria-labelledby="agent">
<div class="say"><h2 id="agent" class="display">Made for agents.</h2>
<p class="lead">Say what you want to play. Claude Code, Codex or Cursor builds it, plays it, looks at the picture and fixes what is wrong.</p>
<ul>
<li data-points="frames">One command plays the game and takes pictures.</li>
<li data-points="problems">Every error names its fix. Dull pictures get a hint too.</li>
<li>Guides, ${recipes} recipes and the whole API, offline.</li>
</ul>
${actions(button('Build with an agent', {href: 'docs/agents/'}), more('llms.txt', 'llms.txt'))}</div>
${terminal(check)}
</section>

<section class="play" id="play" aria-labelledby="plays">
<div class="title"><h2 id="plays" class="display">Play what it draws.</h2>
<p class="lead">Open any real frame in your browser.</p></div>
${cards(plays)}
<p class="also">More to open: <a href="starter/">the starter game</a>, <a href="district/">District</a>, <a href="particle-lab/">Particle Lab</a> and <a href="docs/examples/">every example</a>.</p>
</section>

<section class="start" aria-labelledby="begin">
<h2 id="begin" class="display">Three commands to a game you can play.</h2>
${commands(['./dev new ../my-game', 'cd ../my-game', './dev'], {what: 'the three commands'})}
<p>Run the starter in your clone with Node 24, Git and C++23.<br>The <a class="more" href="docs/distribution/#direct-cmake-and-fetchcontent">native CMake SDK</a> works without Node. APIs may change.</p>
${actions(button('Follow the starter guide', {href: 'docs/starter/', main: true}), button('GitHub', {href: repo, sign: 'git'}), more(`Release v${version}`, release))}
</section>
</main>
${website ? `<aside hidden id="usage" class="usage" data-website="${website}">
<p>Share homepage visits and clicks with self-hosted Umami. <a class="link" href="docs/privacy/">Privacy</a></p>
${button('Allow analytics', {small: true})}
</aside><script type="module" src="analytics.mjs"></script>` : ''}
${foot('./')}
${film()}
${flight()}
<script type="module" src="home.mjs"></script></body></html>`;
}
