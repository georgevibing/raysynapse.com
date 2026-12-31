import {about, live, says} from '../../foundations/story.mjs';
import {icon, strokes} from '../icon/icon.mjs';
import {actions, button, more, round} from './button.mjs';
import {buttons} from './button.client.mjs';

const work = html => live(html, buttons);
export default {title: 'Components/Button', parameters: about(
  'The main button is solid ink, the strongest thing on a black and white page. The others are outlines. The light of the pointer enters on the side where the pointer came in.',
  ['One main button for each view. It names what happens: Make a game.', 'A link that goes somewhere is an `a`, a button that does something here is a `button`. `button()` picks the right one from `href`.', 'A round button for one sign that everybody knows, always with a label for a screen reader.'],
  ['Do not put two main buttons side by side.', 'Do not colour a button. Light is an answer, not a fill.']),
  args: {label: 'Make a game', main: true, small: false, sign: undefined},
  argTypes: {label: {control: 'text', description: 'What happens, in two or three words.'}, main: {control: 'boolean', description: 'The one thing to do next.'},
    small: {control: 'boolean', description: 'For the header and tight rows. 40 px high.'}, sign: {control: 'select', options: [undefined, ...Object.keys(strokes)], description: 'A sign before the words.'}}};

export const Playground = {render: ({label, main, small, sign}) => work(button(label, {main, small, sign}))};
export const Together = {parameters: says('A main button, a second one and a link, in that order.'), render: () => work(actions(button('Make a game', {main: true}), button('Read the guides'), more('Release notes', '#')))};
export const States = {parameters: says('A press gives at once. The focus ring is there without a transition. A button that is busy says so by its cursor and by half its strength.'),
  render: () => work(actions(button('Rest'), button('Busy', {disabled: true}), button('Main, busy', {main: true, disabled: true})))};
export const Round = {render: () => work(actions(round('Search', 'search'), round('Close', 'close'), round('Play the preview', 'play'), round('Restart', 'reset')))};
export const InText = {name: 'Links', parameters: says('Links are underlined everywhere. Colour alone never marks one.'), render: () => `<p style="max-width:34em">Check ${more('device coverage', '#')} before you ship, or read how it works. ${icon('external').replace('<svg', '<svg style="display:inline;vertical-align:-.2em"')}</p>`};
