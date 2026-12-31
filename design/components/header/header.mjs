import {icon} from '../icon/icon.mjs';
import {themeSwitch} from '../theme/theme.mjs';
import {button} from '../button/button.mjs';
// Two strokes that lean toward each other across a gap: a ray, and the place it jumps to.
export const mark = `<svg class="mark" aria-hidden="true" viewBox="0 0 36 36" fill="currentColor"><path d="M1 22 13 3h7L1 32z"/><path d="M8 32 26 3h8L16 32z"/><path d="m22 32 6-10 7 10z"/></svg>`;
export const brand = root => `<a class="brand" href="${root}" aria-label="RaySynapse home">${mark}RaySynapse</a>`;
// One header for every page. The guides add their menu and the search. here is the address of the current part of the site.
export function header(root, {guides = false, here = '', repo} = {}) {
  const link = (href, label) => `<a href="${href}"${here === href ? ' aria-current="true"' : ''}>${label}</a>`;
  return `<header class="top${guides ? ' solid' : ''}">
${guides ? `<button id="nav" class="circle" type="button" aria-expanded="false" aria-controls="chapters" aria-label="Guides menu">${icon('menu')}</button>` : ''}${brand(root)}
<nav id="links" aria-label="Site">${link(root + 'docs/', 'Guides')}${link(guides ? root + 'docs/examples/' : '#play', 'Examples')}${link(root + 'docs/api/', 'API')}<a href="${repo}">GitHub</a></nav>
${guides ? `<button id="search" type="button" aria-haspopup="dialog">${icon('search')}<span>Search</span><kbd aria-hidden="true">Ctrl K</kbd></button>` : ''}
${themeSwitch()}
${guides ? '' : button('Make a game', {href: root === './' ? 'docs/starter/' : root + 'docs/starter/', main: true, small: true}) + `
<button class="menu circle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="links">${icon('menu')}</button>`}
</header>`;
}
