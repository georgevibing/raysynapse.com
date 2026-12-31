# RaySynapse site

The [site](https://raysynapse.com/) includes [Night Shift](../examples/game/README.md), [Tidal Relay](../examples/orbit/README.md), three [world flights](../examples/worlds/README.md), a motion reel, the fire player, [Particle Lab](../examples/particle-lab/README.md), the [current Studio viewer](https://raysynapse.com/studio/), the pinned [alpha viewer](https://raysynapse.com/viewer/) and documentation generated from the repository. No account or running server is required on Pages. The public Pages variable `UMAMI_WEBSITE_ID` enables an optional homepage control. Leave it unset to omit the control. Only after opt-in on the production homepage should Umami receive a view and copy, starter or repository clicks. Stop or reload to switch it off.

## Develop locally

Use Blender 5.1 (set `BLENDER` to the executable if needed), Node 24, pnpm 12.29.0, GNU Make, CMake 3.28+, Ninja, [Slang 2026.24](https://github.com/shader-slang/slang/releases/tag/v2026.24) with `slangc` on PATH and an activated Emscripten 7.0.5 environment. Windows uses the system `tar`. Linux and macOS use `unzip`. Run from the repository root.

```sh
pnpm install --frozen-lockfile
make docs PORT=8080
```

Open [localhost](http://127.0.0.1:8080/). Stop with Ctrl+C. The first build fetches GLM and the public alpha viewer. It verifies the ZIP by SHA-256 before extraction. A local copy at `out/raysynapse-0.1.0-alpha.14-web.zip` is verified the same way.

Open [Studio](http://127.0.0.1:8080/studio/) and drop [the starter yard](../examples/starter/template/levels/yard.glb) to check local model import. After changing the viewer modules, run `make viewer-web`, then `node website/build.mjs` and `node --test website/site.test.mjs`.

For GLBs with KTX2 textures, run `node engine/assets/basis.mjs --fetch` before `make site` so the viewer stages both decoder files. If you set `ENGINE_BASIS_CACHE_DIR` in CMake, point `RAYSYNAPSE_BASIS_DIR` at the same cache for the site build and tests to find the licence. Ordinary GLBs still work without the decoder.

To work on the look or the guides alone you need Node and pnpm, but no compiler. Unpack the published site once and make only the pages again. GitHub keeps the published files of a build for one day, so take the newest [Pages run](https://github.com/georgevibing/raysynapse/actions/workflows/pages.yml) on `main`.

```sh
gh run download RUN_ID -n github-pages -D out/published
mkdir -p out/site
tar -xf out/published/artifact.tar -C out/site
node website/build.mjs --pages
node tools/serve.mjs 8080
```

`--pages` leaves the games, flights and viewers in `out/site` as they are. Two site tests read the local browser builds and fail without them. The full build above remains the check before a publication.

## Work on a component

Everything a page is made of lives in [design](design/README.md): the tokens, the light, the components and their stories. Run `make storybook` and open [localhost](http://127.0.0.1:6006/) to see each component with its states, in both settings and at each width. Storybook has its own packages and lockfile in [storybook](storybook/package.json), so the site and CI do not install them.

```sh
pnpm -C website/storybook install --frozen-lockfile
pnpm -C website/storybook dev
pnpm -C website/storybook build
```

The last command writes a static copy to `out/storybook`. It is a tool for development and is never published. `node --test website/design/tokens.test.mjs` checks the colours, the contrast and the rules for components.

## Build without Make

Without Make, run the underlying commands.

```sh
node examples/night-line/build.mjs --out out/night-line
emcmake cmake -S examples/model-viewer -B out/viewer-web -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build out/viewer-web --target model-viewer
emcmake cmake -S examples/game -B out/game-web -G Ninja -DCMAKE_BUILD_TYPE=Release -DSTATION_PACK:FILEPATH="$PWD/out/night-line/night-line.pack"
cmake --build out/game-web
emcmake cmake -S examples/orbit -B out/orbit-web -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build out/orbit-web
emcmake cmake -S examples/particle-lab -B out/particle-lab -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build out/particle-lab
emcmake cmake -S examples/last-coal -B out/coal-web -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build out/coal-web
emcmake cmake -S examples/worlds -B out/worlds-web -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build out/worlds-web
node packaging/games.mjs
node website/build.mjs
node --test website/site.test.mjs
node tools/serve.mjs 8080
```

## Keep the guides current

Edit the relevant module README or [first steps](../docs/start.md). The table in [map.mjs](../docs/map.mjs) is the map of the guides: group, section, address, title, source file and one plain line. [The contributor guidance](../AGENTS.md#guides-have-one-shape) says when a row may be added. The site loads nothing from another server and sets no cookies. [The privacy page](guides/privacy.md) says so and the site test checks it. Local Markdown links become site links or links to the repository. Heading changes update navigation and search. Run `make site` for a fresh build and checks.

The output directory is `out/site`. With the local server running, rebuild with `node website/build.mjs` after a page, WGSL or route change. Rebuild the CMake target for C++ changes. Check narrow and wide layouts, the search with Ctrl K or Cmd K, the light switch, pause and reset, keyboard focus, free flight and the reel fallback. Details are in [World flights](../examples/worlds/README.md).

## Publication

The [Pages workflow](../.github/workflows/pages.yml) builds public pull requests and publishes successful main builds. The example uses relative resource URLs for both a project subpath and a domain root. The site reads its repository and homepage from [package.json](../package.json). If you configure a custom domain, set `homepage` to the new URL with a trailing slash and update site links in the guides, README, issue templates and [release checks](../packaging/release.test.mjs).

Keep the [viewer pin](../packaging/viewer.json) in sync with [the release](../docs/releases.md). The landing page starts with WebP stills. On a desktop, moving the pointer across the scenery starts a short, muted flight preview. The round play button starts or pauses it on any device. Reduced motion and supported data-saving settings keep the preview manual. Scrolling away or opening the reel or a flight pauses background playback. The full film only loads on play. A flight, its player and its Wasm only load on entry.

## Refresh the media

Use the same revision of the [worlds and their player](../examples/worlds/README.md) for all captures. Capture at 16:9. Use the guided camera at time zero for the three landscape stills. Each silent preview runs the 18-second route in nine seconds at 30 fps. Sample frames 0 through 269 at `frame / 15` seconds. Frame the action to the right of the page title. Start with the guided camera. Over the loop, ease the horizontal offset from zero to 18.1% of the frame for the gate, 19% for the cathedral or 7.3% for the fjord, then back to zero. Widen the vertical field of view by up to 9%, 5% or 15.4% respectively. Export H.264 with a front-loaded index and no audio. Test the final frame against frame zero.

Check seeking on the local server. Drag the reel to the last few seconds. The source address should appear without a restart or full reload.

The 30-second reel shows the three worlds with other cameras, then Night Shift, Tidal Relay and Meridian. Every shot is recorded from the Direct3D 12 players at normal speed. Check the opening gate, the whale and its splash, the names of the places and the end title. Include the score and effects in the reel only. Inspect the decoded uploads and test the static fallback, responsive crops and keyboard controls before publishing.

### The frame with the cables

`media/court/` holds 32 captures of Meridian from one camera, one for every choice of plugs, at 1440 × 900 and at 720 × 450 in `small/`. The five digits of a name are sun, sky, lamps, materials and fog, and 1 means on. They come from the browser player on High without the HUD or wind.

| Part | What off means |
| --- | --- |
| Sun | No sunlight and no sun shadows |
| Sky | `Effects::environmentScale` is 0 |
| Lamps | `Pipeline::setLights({})` |
| Materials | Scene data: every opaque surface gets one matte grey material. The bushes keep their colour |
| Fog | `Effects::fog.extinction` is 0 and there are no fog volumes |

The exposure is held, so a frame gets darker when a light goes. The fog is set for this view and is thinner than in the game. Capture all 32 in one run: they lie on top of each other in the page. `media/parts/` holds the crops of the six feature pictures from the same game and Night Shift.
