# Working on raysynapse.com

This repository makes the landing page of [RaySynapse](https://github.com/georgevibing/raysynapse) and the pages around its guides. It is a static site: Node writes HTML, CSS and a little script into `out/site`. There is no framework and no server.

## Start

```sh
pnpm install --frozen-lockfile
pnpm content # the guides and the finished games of the renderer, into raysynapse/
pnpm build   # everything, once
pnpm serve   # http://127.0.0.1:8080/
```

| While you work | Command |
| --- | --- |
| Make only the pages again, in about a second | `pnpm pages` |
| See each component with its states | `pnpm storybook` |
| Read the built files for mistakes | `pnpm test` |
| Open every page in Chromium | `pnpm look`, after `pnpm exec playwright-core install chromium` once |
| Use your own checkout of the renderer | `RAYSYNAPSE_DIR=../raysynapse pnpm pages` |

## Go to the right place

| To change | Edit |
| --- | --- |
| Words, pictures and order of the landing page | [home.mjs](home.mjs) |
| A colour, a size, a time | [design/tokens.mjs](design/tokens.mjs), and [design/light.mjs](design/light.mjs) for light |
| A button, a card, the header, the search | Its folder in [design/components](design/components) |
| How Markdown becomes a page, the search, `llms.txt` | [docs.mjs](docs.mjs) |
| The head of every page and the footer | [layout.mjs](layout.mjs) |
| Where the renderer's files are found | [paths.mjs](paths.mjs), and nowhere else |
| **The text, the title or the order of a guide, the API, the install commands, a game** | The [renderer's repository](https://github.com/georgevibing/raysynapse). Nothing in `raysynapse/` or `out/` is edited here |

## Work in this order

1. **Look first.** Open the page and Storybook. Most changes are a new state of a component that exists.
2. **Change one thing.** Take every colour, size and time from the tokens. Write markup that works before its script runs.
3. **See it.** Run `pnpm pages` and look at a phone and a desktop width, in the light and the dark setting, with the keyboard only and with reduced motion. A change of light or motion is judged moving, not in a still.
4. **Check it.** Run `pnpm build`, `pnpm test` and `pnpm look`. A new rule that a machine can hold becomes a test.
5. **Show it.** Before a change of the look or of the landing page's outline, show the owner a picture or a local page and wait for a yes. Small fixes need none.

A push to `main` publishes. If a check fails, the last good site stays. To take a change back, revert its commit and push.

## What the site is

- **Few plain words.** Say what a player or a developer gets, in short sentences that a newcomer understands. The landing page has at most 480 words and one call to action in each section. Detail belongs in a guide.
- **Real frames.** Every picture and film comes from a running RaySynapse player. Say so beside it when a scene adds its own shaders or is experimental. Never show generated art as a frame, and never show output that a command did not print.
- **Black, white and light.** The page is plain black or plain white, and its greys have no hue. Light is the only colour. It comes from the lamp in `light.mjs` or from a picture that lights the edge of its own box. No second accent, no tinted ground, no gradient behind text, no rainbow.
- **Two typefaces.** Mona Sans for words and Monaspace Neon for code.
- **The first screen is a promise.** It says what RaySynapse is, how to install it in one box, and shows a real frame that five cables take apart. Each choice of plugs is its own capture.
- **Motion answers.** Something moves because a reader touched it, and it runs from there to what changed. A press takes 110 ms, a menu at most 240 ms and a whole signal at most 900 ms. Nothing plays when a guide opens, nothing loops off screen, and the page never takes over scrolling.

The [design guide](design/README.md) has the times, the sizes and the way to add a component.

## What must never break

- **Everyone can use it.** WCAG 2.2 AA at least. Text keeps 7:1 on the page, a control's outline 3:1. The focus ring is always visible. Everything works without the script, without WebGPU and with reduced motion.
- **Nobody is tracked.** No cookie, no advertising, no file from another server. The optional count of visits stays off until a reader allows it. If a page starts to store or send anything, [the privacy page](guides/privacy.md) changes in the same commit.
- **Addresses last.** A page keeps its address for good. The npm package, the games and other sites link to it.
- **People and assistants find it.** One `h1`, an own title and a true description on every page, a Markdown copy of every guide, and nothing closed in `robots.txt`.
- **WebGPU only.** No WebGL, not even as a fallback. A shader has bounded loops, one clock, and rests when nothing changes.
- **It stays light.** No library in the browser. A game or a film loads only when somebody opens it. Give every picture its size and keep it small.
- **No secrets.** The workflow uses none.

## Easy to miss

- `pnpm pages` needs one full build before it.
- The guides and the games always come from one commit of the renderer. `pnpm content` fetches both.
- A change in the renderer is live about 45 minutes after its push: its games are built, [follow.mjs](follow.mjs) finds them within a quarter of an hour, and the site is built and checked.
- A new component appears only when its name is in [design/bundle.mjs](design/bundle.mjs).
- Storybook has its own packages and lockfile in `storybook/`. The site never installs them.
- New fonts, icons and art are named in [NOTICES.md](NOTICES.md).
