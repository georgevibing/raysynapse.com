import {about, says} from '../../foundations/story.mjs';
import {viewport as markup} from '../viewport/viewport.mjs';
import {viewport} from '../viewport/viewport.client.mjs';

export default {title: 'Landing/Cables', parameters: {layout: 'padded', ...about(
  'Cables that feed a frame. Each brings one part of the picture. Pull a plug and that part drains out, push it back and light spreads from where the cable enters.',
  ['For a real frame that a reader can take apart. Every choice of plugs is its own capture from the renderer.', 'The switch does all the work: press it, tap it or use the space key. Carrying the plug with the mouse is an extra.', 'Offer a part only when its absence is seen at once.'],
  ['Do not blend two pictures to fake a third.', 'Do not use more than five cables. The picture leads.'])}};
const stage = `<div class="scene" style="max-width:760px;margin:auto">${markup([['choir', 'The Drowned Choir', 'A flooded cathedral']])}</div>`;
const tall = text => ({docs: {...says(text).docs, story: {height: '760px'}}});
export const Awake = {name: 'All in', parameters: tall('Everything is plugged in.'), render: () => `<section class="hero" style="display:block;min-height:0;margin:0;padding:0">${stage}</section>`, play: () => { viewport().cables.settle(); }};
export const Waking = {parameters: tall('How the page opens: the cables go in one after another.'), render: Awake.render, play: () => { viewport().cables.wake(); }};
export const Pulled = {name: 'Sun and fog off', parameters: tall('A free plug hangs above its switch, and the switch says off.'), render: Awake.render,
  play: ({canvasElement}) => { viewport().cables.settle(); for (const i of [2, 4]) canvasElement.querySelectorAll('.switch')[i].click(); }};
export const Phone = {...Awake, globals: {viewport: {value: 'phone'}}};
