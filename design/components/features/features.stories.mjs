import {about, live, says} from '../../foundations/story.mjs';
import {light} from '../box/box.client.mjs';
import {near} from '../box/near.client.mjs';
import {features} from './features.mjs';

export default {title: 'Landing/Feature grid', parameters: about(
  'One box with walls inside, a cell for each thing the renderer does. When it is reached the outline is lit first and the walls grow out of it.',
  ['`features([[name, line, href, picture, picture without it], …])`. Every picture is a real frame. The whole cell is the link, and the name is its text.', 'Six cells fill three columns, two columns or one.'],
  ['Do not turn the cells into separate cards.', 'Do not write more than two short sentences in a cell.'])};
const rows = [
  ['Light', 'A sun with soft shadows, hundreds of lamps, fog, reflections and bounce light.', '#light', 'media/parts/light.webp', 'media/parts/light-off.webp'], ['Image', 'Automatic exposure, HDR screens, bloom and smooth edges.', '#image', 'media/parts/image.webp'],
  ['Materials', 'Metal, glass, cloth and skin. Write your own surfaces in Slang.', '#materials', 'media/parts/materials.webp', 'media/parts/materials-off.webp'], ['Characters', 'Skeletons, blending and foot placement. Crowds on the GPU.', '#characters', 'media/parts/characters.webp'],
  ['Worlds', 'Build levels in Blender. Add terrain, streaming and particles.', '#worlds', 'media/parts/worlds.webp'], ['Game kit', 'Cameras, sound, text, keyboard, gamepads and touch, with live reload.', '#kit', 'media/parts/game-kit.webp'],
];
const story = work => live(`<div style="padding:8px">${features(rows)}</div>`, root => { near(root); work(root.querySelector('.box')); });
const high = text => ({docs: {...says(text).docs, story: {height: '900px'}}});

export const Lit = {name: 'Reached', parameters: high('Move the pointer over it. The walls near the pointer pick up its light.'), render: () => story(box => light(box, {at: .8}))};
export const Focused = {parameters: high('The ring stands inside the cell, so the neighbours do not cover it.'),
  render: () => story(box => { box.classList.add('lit'); box.querySelectorAll('a')[1].focus({focusVisible: true, preventScroll: true}); })};
export const Phone = {globals: {viewport: {value: 'phone'}}, parameters: high('One column. The walls are the lines between the rows.'), render: () => story(box => light(box, {at: .8}))};
