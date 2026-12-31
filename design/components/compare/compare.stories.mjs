import {about, live, says} from '../../foundations/story.mjs';
import {light} from '../box/box.client.mjs';
import {compare as markup} from './compare.mjs';
import {compare} from './compare.client.mjs';

export default {title: 'Landing/Comparison', parameters: about(
  'Two frames of the same moment with a beam of light between them. The reader moves the beam and sees that the pictures agree.',
  ['For two pictures of one size, taken at the same moment from the same camera.', '`compare(figure)` from the client returns `hint()`, which moves the beam once to show that it can.'],
  ['Do not compare different scenes. The beam promises that only one thing changed.', 'Do not call `hint()` more than once.'])};
const frames = {
  before: {src: 'media/meridian-d3d12.webp', alt: 'A small robot walks toward a domed observatory, drawn by Direct3D 12 on Windows', label: 'Windows, Direct3D 12'},
  after: {src: 'media/meridian-webgpu.webp', alt: 'The same frame drawn by WebGPU in a browser', label: 'Browser, WebGPU'},
  label: 'Slide between the Windows frame and the browser frame', caption: 'Drag the line.'};
const story = work => live(`<div style="max-width:860px;padding:8px">${markup(frames)}</div>`, root => {
  light(root.querySelector('.pair'), {at: .2});
  work(compare(root.querySelector('.compare')), root);
});
const high = {docs: {story: {height: '620px'}}};

export const Dragging = {parameters: {docs: {...high.docs, ...says('Drag anywhere on the picture. The beam gets brighter the faster it moves, and the handle settles when it is let go.').docs}},
  render: () => story(() => {})};
export const Hint = {name: 'Showing that it moves', parameters: {docs: {...high.docs, ...says('Once, half a second after the frame is lit. It stops at the first touch and never runs with reduced motion.').docs}},
  render: () => story(beam => setTimeout(beam.hint, 700))};
export const Keyboard = {parameters: {docs: {...high.docs, ...says('It is a range input, so the arrow keys, Home and End work and a screen reader says where it stands.').docs}},
  render: () => story((beam, root) => root.querySelector('input').focus({focusVisible: true, preventScroll: true}))};
