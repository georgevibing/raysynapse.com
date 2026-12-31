import {readFileSync} from 'node:fs';
import {code} from './paths.mjs';

const metadata = JSON.parse(readFileSync(code('package.json'), 'utf8'));
export const repo = metadata.repository.replace(/^github:/, 'https://github.com/');
export const version = metadata.version;
export const release = repo + '/releases/tag/v' + version;
export const site = metadata.homepage;
export const worlds = [
  ['choir', 'The Drowned Choir', 'A shaft of daylight in a flooded cathedral with stained-glass windows', 'Stone, water and light'],
  ['heliopause', 'Heliopause', 'A machine gate over red dunes at sunset', 'Dunes, metal and dust'],
  ['meridian', 'Blue Meridian', 'Northern lights and a ringed planet above a glacial fjord', 'Ice, aurora and stars']
];
// Scenes that open by their address. The first screen does not show them.
export const guests = [['flats', 'Salt Flats']];

export {icon, logo} from './design/components/icon/icon.mjs';
import {icon} from './design/components/icon/icon.mjs';
import {brand, header as top} from './design/components/header/header.mjs';
import {boot} from './design/components/theme/theme.mjs';
export {brand};
export const header = (root, options = {}) => top(root, {repo, ...options});
// One footer for the landing page and every guide.
export const foot = root => `<footer class="foot"><div>${brand(root)}<p>An open-source renderer for real-time 3D games. MIT licensed.</p><p class="by">Made by <a href="https://x.com/georgevibing" rel="me noopener">georgevibing<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></a></p></div>
<div><h2>Use it</h2><a href="${root}docs/starter/">Make a game</a><a href="${root}docs/">Guides</a><a href="${root}docs/api/">API reference</a><a href="${root}docs/agents/">Build with an agent</a></div>
<div><h2>See it</h2><a href="${root}docs/examples/">Games and examples</a><a href="${root}viewer/">Model viewer</a><a href="${root}docs/features/">All features</a></div>
<div><h2>Project</h2><a href="${repo}">GitHub</a><a href="${release}">Release v${version}</a><a href="${root}docs/privacy/">Privacy</a><a href="${root}docs/notices/">Credits</a></div></footer>`;
const attribute = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
// Structured data for search engines and assistants. It may only say what the page itself says.
export const data = graph => `<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@graph': graph}).replaceAll('<', '\\u003c')}</script>`;
// page.path is the page's address under the site. page.extra is more markup for the head.
export function head(title, root, css, description, page = {}) {
 const desc = attribute(description), name = attribute(title), url = site + (page.path ?? '');
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">${boot}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</title><meta name="description" content="${desc}">
<meta name="robots" content="${page.hidden ? 'noindex' : 'index,follow,max-image-preview:large'}">${page.hidden ? '' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)"><meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)"><meta property="og:type" content="${page.article ? 'article' : 'website'}">
<meta property="og:site_name" content="RaySynapse"><meta property="og:url" content="${url}">
<meta property="og:title" content="${name}"><meta property="og:description" content="${desc}">
<meta property="og:image" content="${site}media/share.jpg"><meta property="og:image:width" content="1440"><meta property="og:image:height" content="810">
<meta property="og:image:alt" content="RaySynapse. Open source, C++23, Direct3D 12 and WebGPU. A ring-shaped gate stands above dunes at sunset.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${name}"><meta name="twitter:description" content="${desc}"><meta name="twitter:image" content="${site}media/share.jpg">
${page.extra ?? ''}<link rel="icon" href="${root}mark.svg" type="image/svg+xml">
<link rel="preload" href="${root}mona.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}base.css"><link rel="stylesheet" href="${root}${css}.css">
</head><body><a class="skip" href="#main">Skip to content</a>`;
}
