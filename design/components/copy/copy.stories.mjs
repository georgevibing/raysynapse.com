import {about, live, says} from '../../foundations/story.mjs';
import {copy} from './copy.mjs';
import {copies} from './copy.client.mjs';

const command = (lines, what) => `<div class="box raised" style="display:flex;align-items:center;gap:12px;max-width:560px;padding:10px 10px 10px 20px"><pre style="flex:1;min-width:0;overflow:auto;font-size:14.5px;line-height:1.7" tabindex="0" role="region" aria-label="Command"><code>${lines.map(line => `<span class="ln" style="display:block">${line}</span>`).join('')}</code></pre>${copy(what)}</div>`;
export default {title: 'Components/Copy', parameters: about(
  'Takes the lines beside it. The word changes to Copied, a screen reader says so, and a signal leaves the button and runs round what was copied.',
  ['Beside a command or a block of code.', 'Name what it takes: `copy(\'the npm command\')`. The label is read aloud.'],
  ['Do not hide it until the pointer comes. A finger has no hover.', 'Do not move the focus. The reader stays where they are.'])};
export const OneCommand = {name: 'One command', render: () => live(command(['npm install raysynapse'], 'the npm command'), copies)};
export const SeveralLines = {name: 'Several lines', parameters: says('Each line is copied on its own line, which every shell reads.'), render: () => live(command(['./dev new ../my-game', 'cd ../my-game', './dev'], 'the three commands'), copies)};
export const Refused = {parameters: says('A browser may refuse the clipboard. Then the button asks the reader to select the lines.'),
  render: () => live(command(['npm install raysynapse'], 'the npm command'), root => {
    root.addEventListener('click', event => { if (event.target.closest('.copy')) { event.stopPropagation(); root.querySelector('.copy span').textContent = 'Select the lines to copy'; } }, true);
  })};
