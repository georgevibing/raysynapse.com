# The design of the site

Every page of [raysynapse.com](https://raysynapse.com/) is made of the parts in this folder. `make storybook` shows each one with its states.

The idea is light that jumps a gap and brings something to life. On the first screen a real frame hangs on five cables. Push a plug in and light runs up the cable, crosses into the picture and that part of the frame wakes. Everywhere else the same signal runs from what the reader touched to what changed, and the guides sit on lines like connections on a board. The words are node, link and signal. Nothing is drawn as a nerve or a brain.

## What holds everywhere

- **Black, white and light.** The page and its greys have no hue. The only colour is light, and it has two sources. [light.mjs](light.mjs) is the lamp of the site at nine exposures, from faint cobalt to white. The other source is a picture: it lights the edge of its own box, in its own colours. Nobody picks a colour by hand.
- **Ink on paper.** The light setting is drawn for itself, not turned around. Light is dark blue ink there, because a glow on white cannot be seen.
- **Two typefaces.** Mona Sans for words, Monaspace Neon for code.
- **One bend.** 14 px for a box, 10 px for a control in it, 6 px for a chip.
- **Light from the picture.** The sun of the first frame falls out of it, in the direction it has in the scene, and goes when its plug is pulled. A box under the pointer or the focus gets a rim like cut glass. See [rays](components/rays/rays.mjs). A box without a picture shines in the light of the lamp.
- **One gesture.** A signal runs along a link, jumps a small gap, and the box it reaches forms. It goes from what was touched to what changed.

## Times

| What | How long |
| --- | --- |
| A press | 110 ms |
| A colour, a tooltip, anything that leaves | 160 ms |
| A menu, a tab, a knob | 240 ms |
| A signal along a link, on the landing page | 160 to 320 ms |
| The gap | 80 to 120 ms |
| Round a box | 240 to 480 ms, and at most 200 ms in the guides |
| All of it together | At most 900 ms |

What a key does happens at once. Nothing plays when a guide opens. With reduced motion everything is simply there.

The rim of a box answers within 100 ms, closes in at most 780 ms and is gone in half a second. A glint goes on round only while the pointer stays. WebGPU draws it on one clock that stops when nothing changes. Where WebGPU is missing, a box shows a plain line near the pointer.

## Where things are

| File | What it holds |
| --- | --- |
| [light.mjs](light.mjs) | The lamp, its steps, the contrast measure and the code for shaders |
| [tokens.mjs](tokens.mjs) | Colours for both settings, sizes, space, bends, times and curves |
| [base.css](base.css) | The page itself: typefaces, text, focus, reduced motion, high contrast |
| [bundle.mjs](bundle.mjs) | Which component goes into which stylesheet |
| `components/<name>/` | One component: markup, styles, script and stories |
| `pages/` | What only one page needs: its layout |
| `foundations/` | The stories about light, colour, type, space and motion |

## Add a component

1. Look in Storybook first. A new state of a component is better than a new component.
2. Make `components/<name>/`. `<name>.mjs` returns the markup as text, `<name>.css` styles it and `<name>.client.mjs` makes it answer. Leave out what it does not need.
3. Take every colour, size, bend and time from the tokens. The markup has to work without the script.
4. Add the name to its row in [bundle.mjs](bundle.mjs). `base` is for every page, `home` for the landing page and `docs` for the guides.
5. Write `<name>.stories.mjs`: what it is, when to use it, when to leave it, and each state. Its title starts with `Components/`, `Landing/` or `Guides/`.
6. Run `node --test website/design/tokens.test.mjs`. Then look at it in both settings, at phone and desktop width, with the keyboard and with reduced motion.

## Accessibility

The site follows WCAG 2.2 at level AA. Two rules go further by choice, from level AAA: the focus ring is as strong as [2.4.13](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) asks, and motion that an interaction starts can be turned off, as [2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) asks. Storybook runs axe on every story you open and reports what it finds as errors. A machine finds only part of the problems, so use the keyboard and a screen reader too.
