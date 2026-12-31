import {about, live, says} from '../../foundations/story.mjs';
import {sidebar} from './sidebar.mjs';

const row = (label, section = '', here = false) => ({href: '#' + label.toLowerCase().replaceAll(' ', '-'), label, section, here});
const groups = here => [
  {name: 'Start', open: !here, rows: ['Get started', 'Make a game', 'Build with an AI agent'].map(label => row(label))},
  {name: 'Features', open: here, rows: [row('All features'), row('Sun shadows', 'Light'), row('Fog and light shafts', 'Light', here), row('Reflections', 'Light'), row('Bloom and colour', 'Image'), row('HDR screens', 'Image')]},
  {name: 'Reference', open: false, rows: [row('Glossary')]}];
const list = here => live(`<nav id="chapters" aria-label="Guides" style="display:block;position:static;height:auto;max-width:272px">${sidebar(groups(here), {href: '#', here: !here})}</nav>`);
export default {title: 'Guides/Sidebar', parameters: about(
  'Every guide by group and section, on one line. The lit node is where you are. A filled quiet node is a guide you have opened, which only your browser knows.',
  ['Open only the group of the current guide.', 'Keep a label short enough for one line. The one plain line about a guide belongs on the map.'],
  ['Do not store which guides were read.', 'Do not add a group. The renderer's map of the guides has five.'])};
export const InAGuide = {name: 'In a guide', render: () => list(true)};
export const OnTheMap = {name: 'On the map', parameters: says('On the page of all guides the first group is open.'), render: () => list(false)};
