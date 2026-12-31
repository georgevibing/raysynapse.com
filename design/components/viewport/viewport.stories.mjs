import {about} from '../../foundations/story.mjs';
import {viewport as markup} from './viewport.mjs';
import {viewport} from './viewport.client.mjs';

const worlds = [
  ['choir', 'The Drowned Choir', 'A shaft of daylight in a flooded cathedral with stained-glass windows'],
  ['heliopause', 'Heliopause', 'A machine gate over red dunes at sunset'],
  ['meridian', 'Blue Meridian', 'Northern lights and a ringed planet above a glacial fjord'],
];
export default {title: 'Landing/Viewport', parameters: {layout: 'fullscreen', ...about(
  'A real frame, what feeds it, and the choice of pictures. It opens on a game that the cables take apart. The other pictures are live scenes that open as a flight.',
  ['`viewport(worlds)` for the markup and `viewport()` from the client for its behaviour.', '`view.cables.wake()` when the page opens, `view.cables.settle()` when it should simply be there. The hero sends `world` when another picture is chosen.'],
  ['Do not start the preview for a visitor who saves data or asks for less motion.', 'Do not let the pictures change by themselves. The reader may be holding a plug.'])}};
const stage = `<section class="hero"><div class="pitch"><h1 class="display">A renderer for real&#8209;time 3D&nbsp;games.</h1><p>A frame, its cables and three live worlds.</p></div><div class="scene">${markup(worlds)}</div></section>`;
export const Game = {render: () => stage, play: () => { viewport().cables.settle(); }};
// Choose a picture, swipe, or use the arrow keys.
export const World = {render: () => stage, play: () => { const view = viewport(); view.cables.settle(); view.select(1); }};
