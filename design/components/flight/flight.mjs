import {icon} from '../icon/icon.mjs';
import {button, round} from '../button/button.mjs';
// The reel, and a world to fly through. Both are dark in every theme, because they are pictures.
export const film = () => `<dialog id="film" class="dark" aria-label="RaySynapse showcase reel"><button class="circle close" type="button" aria-label="Close reel">${icon('close')}</button><video controls playsinline preload="none" aria-label="A desert gate opens onto a black hole that pulls in the sand. Daylight falls on a golden orrery in a flooded cathedral. A whale leaps beneath an aurora. Then three games: Night Shift, Tidal Relay and Meridian. Instrumental music and sound effects."></video></dialog>`;
export const flight = (root = './') => `<dialog id="flight" class="dark" aria-label="Explore a world">
<canvas tabindex="0" aria-label="World flight"></canvas>
<div class="flight-head"><div class="flight-id"><strong></strong><span>Live WebGPU</span></div>
<button class="circle close" type="button" aria-label="Leave world">${icon('close')}</button></div>
<div id="status" role="status"></div>
<div class="hud" hidden>
<div class="hints"><span id="hint"></span> <a href="${root}docs/flights/" target="_blank" rel="noopener">Controls</a></div>
<div class="bar">${round('Pause animation', ['pause', 'play'], {id: 'pause'})}
<div class="track"><input type="range" min="0" max="18" step=".01" value="0" aria-label="Flight position in seconds">
<button id="moment" type="button" aria-label="Jump to the main event"><span></span></button></div>
${round('Restart flight', 'reset', {id: 'reset', title: 'Restart (R)'})}
${button('Fly freely', {id: 'fly', main: true, small: true})}
${round('Toggle fullscreen', 'expand', {id: 'full'})}
</div></div>
<div class="touch" hidden><button type="button" data-key="KeyW" aria-label="Forward">↑</button><button type="button" data-key="KeyS" aria-label="Backward">↓</button></div>
</dialog>`;
