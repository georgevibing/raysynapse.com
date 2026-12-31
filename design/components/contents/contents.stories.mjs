import {about, live, says} from '../../foundations/story.mjs';
import {contents} from './contents.mjs';
import {contents as follow} from './contents.client.mjs';

const toc = [['turn-it-on', 'Turn it on', 2], ['use-your-own-loop', 'Use your own loop', 3], ['what-lights-it', 'What lights it', 3], ['cost', 'Cost', 2], ['limits', 'Limits', 2], ['when-it-fails', 'When it fails', 2]];
const page = (rows, options) => live(`<main>${contents(rows, options)}<article>${rows.map(([id, label, depth]) => `<h${depth} id="${id}">${label}</h${depth}>` + '<p>Scroll the page. The lit part of the line follows what is on the screen.</p>'.repeat(5)).join('')}</article></main>`, () => follow());
export default {title: 'Guides/On this page', parameters: about(
  'The sections of a guide on one line. The lit part is what the screen shows now. Below 1180 px it folds into a box above the text.',
  ['On every page with two sections or more.', 'A smaller node is a task inside a section.'], ['Do not list more than two levels.'])};
export const Guide = {render: () => page(toc)};
export const API = {name: 'API page', parameters: says('Types are names in code, so they are set in the code face.'), render: () => page([['pipeline', 'Pipeline', 2], ['settings', 'engine::Settings', 3], ['frame', 'engine::Frame', 3]], {types: true})};
