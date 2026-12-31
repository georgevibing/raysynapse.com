import {icon} from '../icon/icon.mjs';
import {button, round} from '../button/button.mjs';
import {frame, patch, source} from '../patch/patch.mjs';

const sizes = '(max-width: 1079px) 100vw, 58vw';
// The game that opens the page. Its picture is taken apart by cables. parts is a list of [name, digit].
export const court = {folder: 'court/', name: 'Meridian', about: 'Real frames. Pull a plug.', position: '46% 50%',
  alt: 'An orange robot before an arch in the evening sun. In the hall behind it shines a great brass lens',
  parts: [['Lamps', 2], ['Sky', 1], ['Sun', 0], ['Materials', 3], ['Fog', 4]],
  // The sun of the scene comes from the upper left. Its light shows in the air when there is fog, and is gone without the sun.
  sun: {falls: [.62, .78], much: parts => parts.has(0) ? parts.has(4) ? 1 : .22 : 0}};
// A scene with its own shaders says so beside the picture.
const scene = 'A live scene. It adds its own shaders to the stock pipeline.';
// The first picture is in the page and in the head as a preload. The others wait until somebody points at them.
export const preload = root => { const {src, srcset} = source(root + court.folder, '1'.repeat(court.parts.length)); return `<link rel="preload" as="image" href="${src}" imagesrcset="${srcset}" imagesizes="${sizes}" fetchpriority="high">`; };
// A picture from the renderer. Under it hang the cables that feed it, or the controls of a player, and then the choice of pictures.
// worlds is a list of [id, name, description of the picture]. media is the folder of the pictures.
export function viewport(worlds, {media = 'media/'} = {}) {
  const thumb = (name, src, i) => `<button type="button" data-about="${i ? scene : court.about}" aria-label="Show ${name}" aria-pressed="${!i}" class="thumb"><img src="${src}" width="108" height="${i ? 62 : 68}" alt=""></button>`;
  return `<div class="viewport box" data-near>
<div class="screen"><div class="depth">
<div class="back shown court" data-id="court">${frame({media: media + court.folder, every: court.parts.length, alt: court.alt, position: court.position, sizes})}</div>
${worlds.map(([id, , alt]) => `<img data-id="${id}" class="back" src="${media}${id}-thumb.webp" data-srcset="${media}${id}-small.webp 960w, ${media}${id}.webp 1920w" sizes="${sizes}" width="1920" height="1080" loading="lazy" alt="${alt}" aria-hidden="true">`).join('')}
</div></div></div>
<div class="dock">
${patch(court.parts)}
<div class="controls away">${round('Play scene preview', ['play', 'pause'], {id: 'motion', title: 'Play scene preview'})}${button('Fly through it', {id: 'enter', sign: 'cube', small: true})}</div>
</div>
<div class="rail">
<div class="selection" role="group" aria-label="Choose a picture">
${[[court.name, media + 'court-thumb.webp'], ...worlds.map(([id, name]) => [name, `${media}${id}-thumb.webp`])].map(([name, src], i) => thumb(name, src, i)).join('')}
</div>
<p class="now" aria-live="polite"><strong id="name">${court.name}</strong> <span id="about">${court.about}</span></p>
<button id="watch" class="link" type="button">Watch the reel</button>
</div>`;
}
