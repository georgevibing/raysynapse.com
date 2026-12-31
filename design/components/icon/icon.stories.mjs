import {about, sheet} from '../../foundations/story.mjs';
import {icon, logo, logos, strokes} from './icon.mjs';

export default {title: 'Foundations/Signs', parameters: about(
  'Signs are drawn on a 24-unit grid with one line weight. They take the colour of the text around them. Logos name a language or a package manager and take that colour too.',
  ['Beside a word, or alone in a round button that has a label.'],
  ['A sign alone says nothing to a screen reader: every one is hidden from it, so give the control a label.', 'Do not colour a logo. Each is a trademark of its owner.'])};
const grid = (names, draw) => `${sheet('.signs{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:20px 12px;color:var(--ink)}.signs svg{width:24px;height:24px;margin-bottom:8px}')}<div class="st signs">${names.map(name => `<div>${draw(name)}<code>${name}</code></div>`).join('')}</div>`;
export const Signs = {render: () => grid(Object.keys(strokes), icon)};
export const Logos = {render: () => grid(Object.keys(logos), logo)};
