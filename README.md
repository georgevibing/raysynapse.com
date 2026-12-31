<h1 align="center">raysynapse.com</h1>

<p align="center">
  <b>The website and the guides of <a href="https://github.com/georgevibing/raysynapse">RaySynapse</a>, the C++23 renderer for real-time 3D games.</b><br>
  This repository holds the site. The renderer has <a href="https://github.com/georgevibing/raysynapse">its own</a>.
</p>

<p align="center">
  <a href="https://github.com/georgevibing/raysynapse.com/actions/workflows/site.yml"><img src="https://github.com/georgevibing/raysynapse.com/actions/workflows/site.yml/badge.svg?branch=main" alt="Site build status"></a>
  <a href="https://github.com/georgevibing/raysynapse"><img src="https://img.shields.io/badge/renderer-RaySynapse-ff854e" alt="The RaySynapse renderer"></a>
  <a href="https://www.npmjs.com/package/raysynapse"><img src="https://img.shields.io/npm/v/raysynapse?label=npm&color=cb3837" alt="RaySynapse on npm"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-39826e" alt="MIT licence"></a>
</p>

<p align="center">
  <a href="https://raysynapse.com/"><b>Open the site</b></a> ·
  <a href="https://raysynapse.com/docs/">Guides</a> ·
  <a href="https://github.com/georgevibing/raysynapse">Renderer</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#the-design">Design</a> ·
  <a href="#contributing">Contributing</a> ·
  <a href="https://raysynapse.com/night-shift/?pipeline"><b>Play a demo</b></a>
</p>

<p align="center">
  <a href="https://raysynapse.com/"><img src=".github/pictures/landing.webp" alt="The landing page. A real frame of two robots before an observatory hangs on five cables named lamps, sky, sun, materials and fog, and its sunlight falls out of the picture onto the page." width="100%"></a>
  <br>
  <sub>The landing page. The picture is a real frame of the renderer. Pull a plug and that part of it goes.</sub>
</p>

> [!NOTE]
> The site is moving in. For a few days raysynapse.com is still published from the renderer's repository. Until that one hands over its finished games, `pnpm get` finds nothing.

## What is RaySynapse?

[RaySynapse](https://github.com/georgevibing/raysynapse) is an open-source renderer for real-time 3D games. The same C++ and the same shaders draw with Direct3D 12 on Windows, with WebGPU in a browser and with native Vulkan on Windows, Linux and Android. You keep the game. It draws the frame.

**Want to make a game?** You are one repository too far. Go to the [renderer](https://github.com/georgevibing/raysynapse#quick-start) or read [the first steps](https://raysynapse.com/docs/start/).

## Quick start

You need [Node.js 24](https://nodejs.org), [pnpm](https://pnpm.io), Git and the [GitHub CLI](https://cli.github.com/), signed in with `gh auth login`. You need no compiler.

```sh
git clone https://github.com/georgevibing/raysynapse.com.git
cd raysynapse.com
pnpm install --frozen-lockfile
pnpm get
pnpm build
pnpm serve
```

Open [localhost](http://127.0.0.1:8080/). `pnpm get` fetches the guides and the finished browser games of the renderer into `raysynapse/`. After the first build, `pnpm pages` makes only the pages again and takes about a second.

## What is where

| What | Where |
| --- | --- |
| The landing page | [home.mjs](home.mjs) |
| How a guide becomes a page, the search and `llms.txt` | [docs.mjs](docs.mjs) |
| Colours, type, light and every component | [design](design/README.md) |
| Pictures and films | [media](media) |
| The privacy page | [guides/privacy.md](guides/privacy.md) |
| **The text of the guides, the API reference and the games** | [In the renderer's repository](https://github.com/georgevibing/raysynapse/tree/main/docs), beside the code they describe |

To see a guide on the site while you write it, build with your own checkout of the renderer:

```sh
RAYSYNAPSE_DIR=../raysynapse pnpm pages
```

## The design

| A guide | The components |
|---|---|
| ![A guide in the light setting, with the list of guides on the left and the parts of the page on the right](.github/pictures/guide.webp) | ![The component gallery with the colours of the design](.github/pictures/components.webp) |

The page is black or white, and light is its only colour. Every part is a small component without a framework, with its states, its rules and an accessibility check in a gallery. Run `pnpm storybook` and open [localhost](http://127.0.0.1:6006/). [The design guide](design/README.md) says how it all fits together.

- **No tracking.** No cookies, no ads, and every file comes from the site itself. A test scans every built page. An optional count of visits is off until a reader allows it.
- **For everyone.** It works with the keyboard, without the script, with reduced motion, on a phone and in both settings.
- **For agents too.** Every guide has a Markdown copy, and [llms.txt](https://raysynapse.com/llms.txt) lists them.

## Check it

`pnpm test` reads the built files: every link, the length of the landing page, contrast, search data and that nothing loads from another server. `pnpm look` then opens every page in Chromium at desktop and at phone size. It fails on an error, a request to another server, a cookie, stored data or a page wider than the screen. Install the browser once with `pnpm exec playwright-core install chromium`.

## How it is published

The [Site workflow](.github/workflows/site.yml) publishes every push to `main`. Twice an hour it also looks for new guides and games of the renderer and publishes those. When a check fails, the last good site stays online.

## Contributing

Bug reports, questions and pull requests are welcome. Read the [contributing guide](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md) first. Report security issues [privately](SECURITY.md). Anything about the renderer or the text of a guide belongs in the [renderer's repository](https://github.com/georgevibing/raysynapse/issues).

## Licence

[MIT](LICENSE). Fonts, logos and art of others are named in [NOTICES.md](NOTICES.md).
