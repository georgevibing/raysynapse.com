import {bend, space} from '../tokens.mjs';
import {about, says, sheet} from './story.mjs';

export default {title: 'Foundations/Space and bend', parameters: about(
  'Space comes in ten steps. Corners share one bend: a box takes 14 px, a control in it 10 px and a chip 6 px, so an inner corner always sits inside the outer one.',
  ['Use a step for every margin and gap.', 'Give a box inside a box the next smaller bend.'],
  ['Do not round one corner alone, and do not make a pill. Only a node, a dot that holds one sign or none, is a circle.'])};

export const Space = {render: () => `${sheet('.bar{height:14px;background:var(--ink);border-radius:2px;max-width:60vw}')}<div class="st"><table><tbody>${Object.entries(space).map(([name, value]) =>
  `<tr><td><code>--s-${name}</code></td><td><div class="bar" style="width:${value}"></div></td><td><code>${value}</code></td></tr>`).join('')}</tbody></table></div>`};
export const Bend = {parameters: says('The corner radius of the site, from the outside in.'), render: () => `${sheet('.nest{border:1px solid var(--edge);padding:22px}')}<div class="st"><div class="nest" style="border-radius:var(--bend-box);max-width:460px"><code>--bend-box</code> ${bend.box}<div class="nest" style="border-radius:var(--bend-control);margin-top:14px"><code>--bend-control</code> ${bend.control}<div class="nest" style="border-radius:var(--bend-chip);margin-top:14px;padding:10px 14px"><code>--bend-chip</code> ${bend.chip}</div></div></div></div>`};
