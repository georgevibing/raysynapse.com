import {size} from '../tokens.mjs';
import {about, says, sheet} from './story.mjs';

export default {title: 'Foundations/Type', parameters: about(
  'Mona Sans is the voice. Headlines are light and wide, text is upright and plain. Monaspace Neon is for code. Both are files of this site.',
  ['Give a headline the class `display`. It sets weight, width, spacing and line height together.', 'Use the size tokens. Large sizes follow the width of the screen by themselves.'],
  ['Do not set a headline in bold. It gets its strength from size and space.', 'No third typeface, and no light weight below 24 px: thin strokes break up.'])};

const row = ([name, value]) => `<tr><td><code>--t-${name}</code></td><td style="font-size:var(--t-${name});color:var(--ink);line-height:1.1;${/^(?:h1|display|hero)$/.test(name) ? 'font-weight:320;font-stretch:113%;letter-spacing:-.042em' : ''}">Draw the frame</td><td><code>${value}</code></td></tr>`;
export const Sizes = {render: () => `${sheet('')}<div class="st"><table><thead><tr><th>Token</th><th>Sample</th><th>Size</th></tr></thead><tbody>${Object.entries(size).map(row).join('')}</tbody></table></div>`};
export const Reading = {parameters: says('Text for reading holds 60 to 75 characters in a line and 1.6 of its size from line to line.'),
  render: () => `<h2 class="display">Your game keeps the loop.</h2><p class="lead" style="margin-top:20px;max-width:32em">Hand over a scene and a camera each frame. The renderer draws the picture.</p><p style="margin-top:20px;max-width:68ch">Fill a street with low mist or let sunlight through a gap in a roof. Distant surfaces fade towards the colour of the lit fog, and the light changes as you move through a beam.</p>`};
export const Code = {parameters: says('Code keeps every character as it is typed. Ligatures are off, so != stays two signs.'),
  render: () => `<pre style="font-size:15px;line-height:1.7">auto frame = stage.draw(scene, camera);\nif (!frame) return frame.error(); // 0O 1lI != =&gt;</pre>`};
