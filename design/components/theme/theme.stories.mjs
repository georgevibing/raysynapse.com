import {about, live, says} from '../../foundations/story.mjs';
import {themeSwitch} from './theme.mjs';
import {theme} from './theme.client.mjs';

export default {title: 'Components/Light switch', parameters: about(
  'The page follows the system. The switch turns it to paper or to black, in a circle that opens from the switch itself. The choice is kept on the device and forgotten again when it is what the system asks for anyway.',
  ['Once in the header of every page.'],
  ['Do not store anything else beside it. The privacy page names what is kept.', 'Do not read the theme in a component. Use the roles, they follow by themselves. A canvas listens for `themechange`.'])};
export const Switch = {parameters: says('It is a button that is pressed when the dark theme is on, so a screen reader says "Dark theme, pressed". It stays hidden without the script.'),
  render: () => live(`<div class="box" style="display:flex;align-items:center;gap:16px;padding:18px 22px;max-width:420px">${themeSwitch()}<span>Turn the page to paper or to black.</span></div>`, theme)};
