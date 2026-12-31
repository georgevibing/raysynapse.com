# Contributing to raysynapse.com

You can help without knowing the renderer: fix a page that breaks on your phone, a sentence that confuses, a control that your keyboard or screen reader cannot reach. Please follow our [code of conduct](CODE_OF_CONDUCT.md).

## Is this the right repository?

| You want to change | Go to |
| --- | --- |
| The landing page, the look, the search, a component, the privacy page | Here |
| The text or a picture of a guide, a recipe, the API reference | [docs](https://github.com/georgevibing/raysynapse/tree/main/docs) in the renderer's repository |
| The order of the guides or the line under a title | [docs/map.mjs](https://github.com/georgevibing/raysynapse/blob/main/docs/map.mjs) in the renderer's repository |
| A game, a world, the model viewer or the renderer | [The renderer](https://github.com/georgevibing/raysynapse/blob/main/CONTRIBUTING.md) |

Every guide on the site has a **Source** link that opens the right file.

## Get help or share an idea

- **Found something broken?** [Send a report](https://github.com/georgevibing/raysynapse.com/issues/new?template=bug.yml) with the address of the page, your browser and a screenshot.
- **Have an idea?** [Describe what you were trying to do](https://github.com/georgevibing/raysynapse.com/issues/new?template=idea.yml) before you start a large change. The outline and the look of the landing page are decided by the owner.
- **Suspect a vulnerability?** [Report it privately](SECURITY.md).

## Open a pull request

Fork the repository, create a branch from `main` and keep the change small.

1. Set the site up as the [quick start](README.md#quick-start) shows.
2. Read [the rules of the site](AGENTS.md) for what you touch. They are short, and tests hold most of them.
3. Reuse a component before you write one. A new one gets a story that shows its states. [The design guide](design/README.md) explains how.
4. Look at the result in the light and the dark setting, at phone and desktop width, with the keyboard and with reduced motion.
5. Run `pnpm build`, `pnpm test` and `pnpm look`. Open the pull request and add a picture of what changed.

Use only pictures and films from a running player of RaySynapse, and only material that you may publish. Name fonts, icons and art of others in [NOTICES.md](NOTICES.md). Contributions use the [MIT license](LICENSE).
