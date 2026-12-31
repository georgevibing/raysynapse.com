import {about} from '../../foundations/story.mjs';
import {install} from './tabs.mjs';
import {tabs} from './tabs.client.mjs';
import {copies} from '../copy/copy.client.mjs';

const ways = [
  ['TypeScript', 'typescript', [['npm', 'npm', ['npm install raysynapse'], 'TypeScript guide', '#typescript']]],
  ['C++', 'cplusplus', [
    ['vcpkg', 'vcpkg', ['git clone --depth 1 https://github.com/georgevibing/raysynapse', 'vcpkg install raysynapse --overlay-ports=raysynapse/ports'], 'vcpkg guide', '#vcpkg'],
    ['Conan', 'conan', ['git clone --depth 1 https://github.com/georgevibing/raysynapse', 'conan create raysynapse/packaging/conan --build=missing'], 'Conan guide', '#conan']]],
];
const start = ({canvasElement}) => { tabs(canvasElement); copies(canvasElement); };
export default {title: 'Landing/Install', parameters: about(
  'One box with the command to copy. The language and the package manager are radio buttons, so the choice works with the arrow keys and without a script.',
  ['A new binding is one row in `installs` in home.mjs and a logo in icon.mjs.'],
  ['Do not add a second install box.', 'Do not show a command that fails on a clean machine.'])};
export const Default = {render: () => `<div style="max-width:560px">${install(ways)}</div>`, play: start};
// One language with one way shows no choice.
export const OneWay = {render: () => `<div style="max-width:560px">${install(ways.slice(0, 1))}</div>`, play: start};
export const Narrow = {render: () => `<div style="width:300px">${install(ways)}</div>`, play: start};
