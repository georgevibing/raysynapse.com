import {about, live, says} from '../../foundations/story.mjs';
import {button} from '../button/button.mjs';
import {finder} from './finder.mjs';
import {finder as work} from './finder.client.mjs';

const rows = [['Get started', 'Get started', 'docs/start/#get-started', 'Start'], ['Get started', 'Make a game', 'docs/start/#make-a-game'], ['All features', 'All features', 'docs/features/#features', 'Features'],
  ['Sun shadows', 'Sun shadows', 'docs/sun-shadows/#sun-shadows', 'Features, Light'], ['Sun shadows', 'Cost', 'docs/sun-shadows/#cost'], ['Fog and light shafts', 'Fog and light shafts', 'docs/fog/#fog', 'Features, Light'],
  ['Fog and light shafts', 'When the fog starts again', 'docs/fog/#again'], ['Reflections', 'Reflections', 'docs/reflections/#reflections', 'Features, Light'], ['Reflections', 'Fog', 'docs/reflections/#fog'], ['Shadows plan', 'Shadows plan', 'docs/shadows/#plan', 'Engineering record']];
const search = text => live(button('Search', {small: true}).replace('<button', '<button id="search"') + finder('/'), root => {
  work({rows});
  root.querySelector('#search').click();
  if (text === undefined) return;
  const input = root.querySelector('input');
  input.value = text;
  setTimeout(() => input.dispatchEvent(new Event('input')));
});
export default {title: 'Guides/Search', parameters: about(
  'Search over every guide and section. It opens with Cmd K or Ctrl K, answers on each key press and never leaves the keyboard. Focus stays in the field while the arrows move the choice.',
  ['Titles come before sections, guides before logs and plans.', 'One wrong letter is forgiven when nothing else fits.'],
  ['Do not open it with a bare letter or sign. People who speak to their computer would open it by accident.', 'Do not animate it when a key opens it.'])};
export const Empty = {name: 'Before typing', render: () => search()};
export const Results = {render: () => search('fog')};
export const Slip = {name: 'A slip of the finger', parameters: says('“shadwos” finds shadows.'), render: () => search('shadwos')};
export const Nothing = {name: 'Nothing found', render: () => search('zzqx')};
