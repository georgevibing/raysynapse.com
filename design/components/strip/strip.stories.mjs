import {about, live, says} from '../../foundations/story.mjs';
import {excite} from '../box/box.client.mjs';
import {strip} from './strip.mjs';

export default {title: 'Landing/Wide picture', parameters: {layout: 'fullscreen', ...about(
  'One frame from edge to edge between two quiet sections. It comes up out of the dark as the reader scrolls to it and moves a little slower than the page.',
  ['Once on a page, for a scene that can be opened.', '`small` and `large` are the same picture at 960 and 1920 pixels.'],
  ['Do not put a headline on the picture. The one line says what it is and what a press does.'])}};
const picture = {href: '#meridian', small: 'media/meridian-small.webp', large: 'media/meridian.webp',
  alt: 'Northern lights and a ringed planet above a glacial fjord', line: 'Blue Meridian. Drawn live in a browser tab. Fly through it.'};
const answer = root => root.querySelector('.wide').addEventListener('pointerenter', event => excite(root.querySelector('.box'), {point: [event.clientX, event.clientY]}));

export const Picture = {parameters: {docs: {...says('The pointer lights the line on the side where it came in.').docs, story: {height: '560px'}}}, render: () => live(strip(picture), answer)};
export const Scrolling = {parameters: {docs: {...says('Scroll. Where the browser has no scroll timelines, and with reduced motion, the picture stands still at full light.').docs, story: {height: '560px'}}},
  render: () => live(`<div style="height:90vh"></div>${strip(picture)}<div style="height:90vh"></div>`, answer)};
