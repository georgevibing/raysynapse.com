import {about, live, says} from '../../foundations/story.mjs';
import {light} from '../box/box.client.mjs';
import {terminal as markup} from './terminal.mjs';
import {terminal, ties} from './terminal.client.mjs';

export default {title: 'Landing/Terminal', parameters: about(
  'A command and what it answers. The command is typed once and the answer follows. The box has its full size from the start.',
  ['Real output only. Shorten it and say so in the caption.', '`u` for names, `em` for values, `data-tie` on a part that words elsewhere point at with `data-points`.'],
  ['Do not use it for a command the reader should copy. That is Commands.', 'Do not type more than one line.'])};
const player = (name, ms) => `    <u>"${name}"</u>: { <span data-tie="frames"><u>"frames"</u>: 60</span>, <u>"medianMs"</u>: ${ms}, <span data-tie="problems"><u>"problems"</u>: []</span> }`;
const check = {command: './dev check --all --json', label: 'An agent checks a game on both players',
  lines: ['{', '  <u>"ok"</u>: <em>true</em>,', '  <u>"players"</u>: {', player('windows', 1.42) + ',', player('web', 2.15), '  }', '}'], caption: 'Output shortened.'};
const high = text => ({docs: {...says(text).docs, story: {height: '430px'}}});

export const Typing = {parameters: high('The answer comes line by line, 45 ms apart. With reduced motion everything is there at once.'),
  render: () => live(`<div style="max-width:760px;padding:8px">${markup(check)}</div>`, root => { const answer = terminal(root.querySelector('.term')); light(root.querySelector('.box'), {at: .9}).then(answer.run); })};
export const Pointing = {name: 'Words that point at it', parameters: high('Hover a line of the list. It lights the part of the answer it talks about. The words say everything without it.'),
  render: () => live(`<div style="max-width:760px;padding:8px"><ul style="list-style:none;padding:0;margin-bottom:20px"><li data-points="frames" style="padding:8px 0">One command plays the game.</li><li data-points="problems" style="padding:8px 0">Every error names its fix.</li></ul>${markup(check)}</div>`,
    root => { root.querySelector('.box').classList.add('lit'); ties(root, root.querySelector('.term')); })};
