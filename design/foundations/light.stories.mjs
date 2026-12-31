import {contrast, expose, hex, ramp, steps} from '../light.mjs';
import {about, live, says, sheet} from './story.mjs';

const grade = value => value >= 7 ? 'text' : value >= 4.5 ? 'text, 4.5:1' : value >= 3 ? 'outlines and large type' : 'glow only';
export default {title: 'Foundations/Light', parameters: about(
  'The site has one colour: light. It comes from one lamp seen at different exposures, through a film curve like the one a renderer uses. Faint light is cobalt, then azure, ice and white. The stylesheet and the shader read the same numbers from `light.mjs`.',
  ['Reach for a role from Colour, such as `--signal`. The steps are where the roles come from.', 'Add a step by its exposure, never by eye.'],
  ['Do not pick a blue by hand. A blue that is not on this curve looks like a second lamp.', 'Do not fill an area with it. Light marks an event, a place or a link.'])};

export const Ramp = {parameters: says('Nine steps, one stop of exposure apart. The two numbers are the contrast on black and on white.'),
  render: () => sheet('.ramp{display:grid;grid-template-columns:repeat(auto-fit,minmax(108px,1fr));gap:8px}.ramp i{display:block;height:88px;border-radius:var(--bend-control);border:1px solid var(--line)}.ramp p{margin-top:8px;line-height:1.45}') +
    `<div class="st ramp">${ramp.map((value, i) => { const black = contrast(value, '#000000'), white = contrast(value, '#ffffff');
      return `<div><i style="background:${value}"></i><p><b>--light-${i + 1}</b><br>${steps[i] > 0 ? '+' : ''}${steps[i]} stops<br><code>${value}</code><br>black ${black.toFixed(1)}: ${grade(black)}<br>white ${white.toFixed(1)}: ${grade(white)}</p></div>`; }).join('')}</div>`};

export const Exposure = {parameters: says('Open the lamp up or close it down. Faint light falls to true black, bright light runs out of colour and turns white.'),
  render: () => live(sheet('.lamp{height:180px;border-radius:var(--bend-box);border:1px solid var(--line)}') +
    `<div class="st"><div class="lamp"></div><div class="dials"><label>Exposure <input type="range" min="-5" max="6" step="0.1" value="1"></label><output></output></div></div>`, root => {
    const dial = root.querySelector('input'), show = () => {
      const color = hex(expose(+dial.value));
      root.querySelector('.lamp').style.background = `radial-gradient(circle at 50% 50%,${[0, 1, 2, 3, 4, 5, 6].map(i => hex(expose(dial.value - i * 1.1))).join(',')},#000)`;
      root.querySelector('output').textContent = `${(+dial.value).toFixed(1)} ${color}`;
    };
    dial.oninput = show; show();
  })};
