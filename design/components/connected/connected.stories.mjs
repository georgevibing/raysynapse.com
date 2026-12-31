import {about, live, says} from '../../foundations/story.mjs';
import {near} from '../box/near.client.mjs';
import {connected} from './connected.mjs';
import {connected as work} from './connected.client.mjs';

const links = [['District', 'Many features working together in one level.'], ['Choose a rendering path', 'Four ways to call the renderer and what happens each frame.'], ['A picture as the sky', 'Clouds, stars or a painted dusk behind the level.'],
  ['Distance fog and a flashlight', 'Fade the distance and carry a light.'], ['Sun shadows', 'Soft shadows from the sun across a whole level.'], ['Make a game', 'Create a project, play it, change it and share it.']].map(([title, summary]) => ({href: '#', title, summary}));
const show = count => live(`<div style="max-width:720px">${connected(links.slice(0, count), {escape: text => text})}</div>`, root => { work(); near(root); });
export default {title: 'Guides/Connected guides', parameters: about(
  'The guides this one is tied to most, counted from the real links between them in both directions. Point at one and a signal runs from this page to its box.',
  ['Right after the text, where a reader decides what comes next.', 'The list is the content. The lines are a picture of it and are hidden from a screen reader.'],
  ['Not on an API page.', 'Not with fewer than three links. The build leaves it out.'])};
export const Six = {render: () => show(6)};
export const Four = {render: () => show(4)};
export const Three = {parameters: says('The third box stands alone on its side.'), render: () => show(3)};
export const Phone = {parameters: {...says('A small screen gets the plain list along one line.'), viewport: {defaultViewport: 'mobile1'}}, render: () => show(6)};
