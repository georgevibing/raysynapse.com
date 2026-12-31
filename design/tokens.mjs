// The design tokens. Primitive values first, then what they are for. Components use the second kind only.
// Every colour is a pair: on white paper, then on black. The page follows the reader's system setting,
// and data-theme on the root element overrides it.
import {ramp} from './light.mjs';

const light = i => ramp[i - 1];
export const color = {
  // The page is plain black and white. These carry no hue.
  ground:  ['#ffffff', '#000000', 'The page'],
  raised:  ['#f6f6f6', '#0c0c0c', 'A surface one step off the page: cards, code, menus'],
  lifted:  ['#ebebeb', '#191919', 'A surface on a raised surface: chips, pressed rows'],
  ink:     ['#0a0a0a', '#f5f5f5', 'Headings, text, the main button'],
  quiet:   ['#565656', '#a6a6a6', 'Secondary text. At least 7:1 on the page'],
  edge:    ['#858585', '#707070', 'The outline of a control. At least 3:1 on the page'],
  line:    ['#dedede', '#2b2b2b', 'Resting borders and rules. Decoration only'],
  wire:    ['#9b9b9b', '#636363', 'A resting wire between boxes. Decoration only'],
  // The only colour is light.
  signal:  [light(3), light(6), 'Light you can read: links, the current place, marks in code'],
  hot:     [light(3), light(8), 'The head of a pulse and a box as it lights'],
  glow:    [light(4), light(4), 'The halo around a pulse. Never text'],
};
export const space = {1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '24px', 6: '32px', 7: '48px', 8: '72px',
  gutter: 'clamp(20px,5vw,80px)', section: 'clamp(96px,13vw,190px)', gap: '16px'};
export const size = {
  tiny: '13px', small: '14.5px', text: '17px', lead: 'clamp(18px,1.4vw,21px)',
  h4: '18px', h3: '21px', h2: 'clamp(26px,2.3vw,33px)', h1: 'clamp(38px,4.2vw,60px)', display: 'clamp(38px,5vw,78px)', hero: 'clamp(46px,5.6vw,88px)',
};
// One radius, like the tightest bend a cable takes. A box inside a box takes the smaller one.
export const bend = {box: '14px', control: '10px', chip: '6px', round: '50%'};
// Durations are short because the reader is waiting. Only a signal takes longer, because it travels.
export const time = {press: '110ms', quick: '160ms', move: '240ms', form: '420ms', run: '820ms'};
export const ease = {
  out: 'cubic-bezier(.22,1,.36,1)',         // Something arrives or answers.
  move: 'cubic-bezier(.65,0,.35,1)',        // Something already on the screen goes elsewhere.
  conduct: 'cubic-bezier(.3,.1,.3,1)',      // A pulse runs along a wire.
  settle: 'linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1.004 83.8%,1)', // A knob lets go.
};
export const layer = {under: -1, content: 1, over: 2, sticky: 10, header: 20, skip: 50};

const list = (prefix, values) => Object.entries(values).map(([name, value]) => `--${prefix}${name}:${value};`).join('');
export function css() {
  const pairs = i => Object.entries(color).map(([name, pair]) => `--${name}:${pair[i]};`).join('');
  return `/* Made from website/design/tokens.mjs. */
:root{color-scheme:light dark;${ramp.map((value, i) => `--light-${i + 1}:${value};`).join('')}
${Object.entries(color).map(([name, [paper, black]]) => `--${name}:light-dark(${paper},${black});`).join('')}
${list('s-', space)}${list('t-', size)}${list('bend-', bend)}${list('d-', time)}${list('ease-', ease)}${list('z-', layer)}
--sans:Mona,"Mona Fallback",system-ui,sans-serif;--mono:Neon,ui-monospace,Consolas,monospace}
:root[data-theme=light]{color-scheme:light}
:root[data-theme=dark],.dark{color-scheme:dark}
/* A browser without light-dark() gets the black page. */
@supports not (color:light-dark(#fff,#000)){:root{color-scheme:dark;${pairs(1)}}}
`;
}
