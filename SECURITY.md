# Security policy

[Report a vulnerability of the site privately through GitHub](https://github.com/georgevibing/raysynapse.com/security/advisories/new). For the renderer, its packages or its games use [the renderer's form](https://github.com/georgevibing/raysynapse/security/advisories/new). Keep suspected vulnerabilities and sensitive logs out of public issues and pull requests.

## What to include

- The address of the page, or the file and the commit.
- The smallest steps that show the problem, and your browser.
- What somebody could do with it.

Remove credentials and personal information. You can ask for a private contact in a public issue without describing the vulnerability. Fixes are best effort, with no guaranteed response time.

## What to know

- The site is static. It has no server of its own, no accounts and no database, and it sets no cookies.
- Nothing loads from another server. The one exception is the optional count of visits, and only after a reader allows it. [The privacy page](guides/privacy.md) says what it sends.
- The workflow that publishes uses no stored secret. It takes the guides and the games only from the `main` branch of the renderer.
- Only what is live on [raysynapse.com](https://raysynapse.com/) is supported.
