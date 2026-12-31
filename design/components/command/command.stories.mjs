import {about, live, says} from '../../foundations/story.mjs';
import {light} from '../box/box.client.mjs';
import {near} from '../box/near.client.mjs';
import {copies} from '../copy/copy.client.mjs';
import {commands} from './command.mjs';

export default {title: 'Landing/Commands', parameters: about(
  'The few commands that start a project, set large, with one button that copies them all.',
  ['At the end of the page, where the reader has decided.', 'Only commands that work on a clean machine and that the linked guide shows too.'],
  ['Do not write the prompt into the lines. It is a picture of a prompt, so it is not copied and not read aloud.', 'Do not show more than three lines.'])};
const story = lines => live(`<div style="max-width:860px;padding:8px">${commands(lines, {what: 'the commands'})}</div>`, root => { near(root); copies(root); light(root.querySelector('.box'), {at: .5}); });

export const Three = {parameters: says('Copy takes the three lines without the prompts.'), render: () => story(['./dev new ../my-game', 'cd ../my-game', './dev'])};
export const Long = {name: 'A long line', globals: {viewport: {value: 'phone'}}, parameters: says('A line that does not fit scrolls inside the box. It is never broken, because a broken command is easy to copy wrong.'),
  render: () => story(['git clone --depth 1 https://github.com/georgevibing/raysynapse', './dev'])};
