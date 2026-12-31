import {about, live} from '../../foundations/story.mjs';
import {map} from './map.mjs';
import {map as work} from './map.client.mjs';

const guide = (title, summary) => ({id: title.toLowerCase().replaceAll(' ', '-'), title, summary});
const groups = [{id: 'start', name: 'Start', sections: [{name: '', guides: [guide('Get started', 'What RaySynapse is and the three commands that start a game.'), guide('Make a game', 'Create a project, play it, change it and share it.')]},
    {name: 'Add it to your engine', guides: [guide('Build from source', 'Build the renderer and its examples yourself.')]}]},
  {id: 'features', name: 'Features', sections: [{name: 'Light', guides: [guide('Sun shadows', 'Soft shadows from the sun across a whole level.'), guide('Contact shadows', 'Fine shadows where things touch.')]}, {name: 'Image', guides: [guide('HDR screens', 'Brighter highlights on a screen that can show them.')]}]}];
export default {title: 'Guides/Map', parameters: about(
  'Every guide on one page, by group and section, with one plain line each. Typing narrows it. Without the script the whole map is there and the field is not.',
  ['It draws what `guideMap()` in docs.mjs returns: groups, sections, guides and the links between them.'], ['Do not write a second list of guides anywhere.'])};
const all = groups.flatMap(group => group.sections.flatMap(section => section.guides));
export const Map = {render: () => live(map(groups, {root: '#', escape: text => text, route: all.slice(0, 4)}), () => work())};
