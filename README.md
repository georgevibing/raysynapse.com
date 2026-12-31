# raysynapse.com

The landing page and the guides of [RaySynapse](https://github.com/georgevibing/raysynapse), an open-source C++ renderer for real-time 3D games. The site is static, asks no other server for anything and tracks nobody. See it at [raysynapse.com](https://raysynapse.com/).

> **Moving in.** The site is still published from the [renderer's repository](https://github.com/georgevibing/raysynapse) for a few days. Until that one hands over its finished games, `pnpm get` finds nothing.

## Run it

You need Node 24, pnpm, Git and the [GitHub CLI](https://cli.github.com/), signed in with `gh auth login`. You need no compiler.

```sh
pnpm install --frozen-lockfile
pnpm get
pnpm build
pnpm serve
```

Open [localhost](http://127.0.0.1:8080/). `pnpm get` fetches the guides and the finished browser games of the renderer into `raysynapse/`. Run it again for newer ones. After the first build, `pnpm pages` makes only the pages again and takes about a second.

## Find your way

| What | Where |
| --- | --- |
| The landing page | [home.mjs](home.mjs) |
| How a guide becomes a page, the search and `llms.txt` | [docs.mjs](docs.mjs) |
| Colours, type, light and every component | [design](design/README.md) |
| Each component with its states | `pnpm storybook`, then [localhost](http://127.0.0.1:6006/) |
| Pictures and films | [media](media) |
| The privacy page | [guides/privacy.md](guides/privacy.md) |

**The text of the guides is not here.** It stands beside the code it describes, in the [renderer's repository](https://github.com/georgevibing/raysynapse), together with the [map of the guides](https://github.com/georgevibing/raysynapse/blob/main/docs/map.mjs), the API reference and the install commands. To see a guide on the site while you write it, build with your own checkout:

```sh
RAYSYNAPSE_DIR=../raysynapse pnpm pages
```

## Check it

`pnpm test` checks the built site: every link, the length and the order of the landing page, contrast, reduced motion, search data, and that nothing loads from another server.

## How it is published

The [Site workflow](.github/workflows/site.yml) publishes every push to `main`. It also looks twice an hour for new games and guides of the renderer and publishes them. When a check fails, the last good site stays online. [build.json](https://raysynapse.com/build.json) names the commits that are live.

The Actions variable `UMAMI_WEBSITE_ID` turns on an optional control on the landing page. Only a reader who allows it is counted. The [privacy page](guides/privacy.md) says how.

## Licence

[MIT](LICENSE). The [credits](https://raysynapse.com/docs/notices/) name the fonts and the art.
