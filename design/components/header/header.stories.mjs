import {about, live, says} from '../../foundations/story.mjs';
import {theme} from '../theme/theme.client.mjs';
import {header} from './header.mjs';
import {header as work} from './header.client.mjs';

const repo = 'https://github.com/georgevibing/raysynapse';
const page = (options, tall = '') => live(header('./', {repo, ...options}) + tall, () => { work(); theme(); });
export default {title: 'Components/Header', parameters: {layout: 'fullscreen', ...about(
  'One header for every page. On the landing page it is clear until the page moves under it. In the guides it is solid, has the search and shows along its lower edge how far you have read.',
  ['`header(root)` for the landing page, `header(root, {guides: true})` for a guide.', '`here` marks the part of the site the reader is in, with a node and with `aria-current`.'],
  ['Do not add a second row. A page that needs more places has a sidebar.'])}};
const long = `<main style="padding:48px var(--s-gutter) 1400px"><p class="lead">Scroll to see the header gain its ground.</p></main>`;
export const Landing = {render: () => page({}, long)};
export const Guides = {parameters: {sheet: 'docs', ...says('The line under the header follows the scroll position where the browser can do it by itself.')}, render: () => page({guides: true, here: './docs/'}, long)};
export const OnAPhone = {name: 'On a phone', globals: {viewport: {value: 'phone'}}, parameters: says('The links move into a menu. Escape closes it and gives the focus back.'), render: () => page({}, long)};
