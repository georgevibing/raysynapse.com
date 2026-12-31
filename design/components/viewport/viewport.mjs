import {icon} from '../icon/icon.mjs';
import {button, round} from '../button/button.mjs';

const sizes = '(max-width: 1079px) 100vw, 58vw';
// The first picture is in the page and in the head as a preload. The others wait until somebody points at them.
export const preload = root => `<link rel="preload" as="image" href="${root}choir.webp" imagesrcset="${root}choir-small.webp 960w, ${root}choir.webp 1920w" imagesizes="${sizes}" fetchpriority="high">`;
// A picture from the renderer in a frame, and under it the controls of a player.
// worlds is a list of [id, name, description of the picture]. media is the folder of the pictures.
export function viewport(worlds, {media = 'media/'} = {}) {
  return `<div class="viewport box" data-near>
<div class="screen"><div class="depth">
${worlds.map(([id, , alt], i) => `<img data-id="${id}" class="back${i ? '' : ' shown'}" src="${media}${id}${i ? '-thumb' : ''}.webp" ${i ? 'data-' : ''}srcset="${media}${id}-small.webp 960w, ${media}${id}.webp 1920w" sizes="${sizes}" width="1920" height="1080" fetchpriority="${i ? 'low' : 'high'}" alt="${alt}" aria-hidden="${!!i}">`).join('')}
</div></div>
<div class="rail">
<div class="selection" role="group" aria-label="Choose a world">
${worlds.map(([id, name], i) => `<button type="button" aria-label="Show ${name}" aria-pressed="${!i}" class="thumb"><img src="${media}${id}-thumb.webp" width="108" height="62" alt=""></button>`).join('')}
</div>
<p class="now" aria-live="polite"><strong id="name">${worlds[0][1]}</strong> A live scene. It adds its own shaders to the stock pipeline.</p>
<div class="controls">${round('Play scene preview', ['play', 'pause'], {id: 'motion', title: 'Play scene preview'})}${button('Fly through it', {id: 'enter', sign: 'cube', small: true})}<button id="watch" class="link" type="button">Watch the reel</button></div>
</div></div>`;
}
