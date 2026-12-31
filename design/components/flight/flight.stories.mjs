import {about} from '../../foundations/story.mjs';
import {film, flight} from './flight.mjs';

export default {title: 'Landing/Flight', parameters: {layout: 'fullscreen', ...about(
  'The panels over a world you fly through, and the dialog for the reel. They are dark in both themes, because they lie on pictures.',
  ['`flight()` and `film()` once at the end of the page.'],
  ['Do not blur what lies behind a panel. The picture under it moves, and the blur would be drawn again in every frame.'])}};
const open = prepare => ({canvasElement}) => { const dialog = canvasElement.querySelector('dialog'); prepare(dialog); dialog.showModal(); dialog.querySelector('.close').onclick = () => dialog.close(); };
const picture = dialog => { dialog.style.backgroundImage = 'url("media/heliopause.webp")'; dialog.querySelector('canvas').style.visibility = 'hidden'; dialog.querySelector('.flight-id strong').textContent = 'Heliopause'; };
// The panels over a flight, without the flight.
export const Controls = {render: () => flight(), play: open(dialog => {
  picture(dialog);
  dialog.querySelector('.hud').hidden = false;
  dialog.querySelector('#hint').textContent = 'Space to pause · Backtick to fly · H to hide controls';
  const cue = dialog.querySelector('#moment');
  cue.style.setProperty('--cue', '48%');
  cue.querySelector('span').textContent = 'Gate · 8.6 s';
})};
export const Preparing = {render: () => flight(), play: open(dialog => { picture(dialog); dialog.querySelector('#status').textContent = 'Preparing Heliopause… 42 %'; })};
export const Touch = {render: () => flight(), play: open(dialog => { picture(dialog); dialog.querySelector('.hud').hidden = dialog.querySelector('.touch').hidden = false; dialog.querySelector('#hint').textContent = 'Drag to look · Arrows to move'; })};
export const Reel = {render: () => film(), play: open(() => {})};
