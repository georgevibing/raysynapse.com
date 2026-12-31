import {about} from '../../foundations/story.mjs';
import {viewport as markup} from './viewport.mjs';
import {viewport} from './viewport.client.mjs';

const worlds = [
  ['choir', 'The Drowned Choir', 'A shaft of daylight in a flooded cathedral with stained-glass windows'],
  ['heliopause', 'Heliopause', 'A machine gate over red dunes at sunset'],
  ['meridian', 'Blue Meridian', 'Northern lights and a ringed planet above a glacial fjord'],
];
export default {title: 'Landing/Viewport', parameters: {layout: 'fullscreen', ...about(
  'A frame from the renderer with the controls of a player under it. It is the first picture a visitor sees, so it is painted at once and light only brings it up.',
  ['`viewport(worlds)` for the markup and `viewport()` from the client for its behaviour.', '`view.light({point: [x, y]})` when light first reaches the frame. The hero sends `world` when another world is chosen.'],
  ['Do not hide the picture while something loads. Dim it.', 'Do not start the preview for a visitor who saves data or asks for less motion.'])}};
// The first screen's layout around the frame. Choose a world, swipe, or use the arrow keys.
const stage = `<section class="hero"><div class="hero-light" aria-hidden="true"></div><div class="pitch"><h1 class="display">A renderer for real&#8209;time 3D&nbsp;games.</h1><p>A live frame and the controls of a player.</p></div><div class="scene">${markup(worlds)}</div></section>`;
export const Lit = {render: () => stage, play: () => { viewport().light({at: 0}); }};
// Before the first light arrives the picture is dim, never empty.
export const Waiting = {render: () => stage};
// The worlds take turns until somebody chooses one.
export const TakingTurns = {render: () => stage, play: () => { const view = viewport(); view.light({at: 0}); view.hero.classList.add('touring'); }};
