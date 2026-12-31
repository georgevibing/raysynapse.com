import {contrast} from '../light.mjs';
import {color} from '../tokens.mjs';
import {about, says, sheet} from './story.mjs';

export default {title: 'Foundations/Colour', parameters: about(
  'The page is plain black and white and the greys carry no hue. Every colour is a pair, one for paper and one for black. The page follows the reader\'s system, and the light switch overrides it.',
  ['Name what a colour is for: `--ink`, `--quiet`, `--edge`, `--signal`.', 'Set `color-scheme: dark` on a part that stays black in both themes. Every role follows.'],
  ['Do not write a raw colour in a component. The test fails.', '`--line`, `--wire` and `--glow` are decoration. A control\'s outline is `--edge`, which keeps 3:1.'])};

const panel = scheme => { const at = scheme === 'light' ? 0 : 1; return `<div class="pane" style="color-scheme:${scheme}"><p><b>${scheme === 'light' ? 'Paper' : 'Black'}</b></p><table><thead><tr><th>Role</th><th>On the page</th><th>What it is for</th></tr></thead><tbody>${Object.entries(color).map(([name, pair]) =>
  `<tr><td><i style="background:var(--${name})"></i><code>--${name}</code></td><td>${contrast(pair[at], color.ground[at]).toFixed(1)}:1</td><td>${pair[2]}</td></tr>`).join('')}</tbody></table></div>`; };
const styles = sheet('.pane{background:var(--ground);color:var(--quiet);padding:24px;border:1px solid var(--line);border-radius:var(--bend-box)}.pane+.pane{margin-top:16px}.pane i{display:inline-block;width:26px;height:26px;border-radius:var(--bend-chip);border:1px solid var(--edge);vertical-align:middle;margin-right:10px}');
export const Roles = {parameters: says('Both themes at once. The numbers are computed from the tokens, not typed.'), render: () => `${styles}<div class="st">${panel('light')}${panel('dark')}</div>`};
export const Surfaces = {parameters: says('Two steps off the page are enough. Secondary text stays readable on each.'),
  render: () => `${sheet('.stack{padding:28px;border-radius:var(--bend-box);border:1px solid var(--line)}.stack .stack{margin-top:16px;border-radius:var(--bend-control)}')}<div class="st"><div class="stack" style="background:var(--ground)"><b>Ground.</b> The page.<div class="stack" style="background:var(--raised)"><b>Raised.</b> Cards, code, menus.<div class="stack" style="background:var(--lifted)"><b>Lifted.</b> Chips and pressed rows.</div></div></div></div>`};
