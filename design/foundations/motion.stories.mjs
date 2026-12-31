import {ease, time} from '../tokens.mjs';
import {about, live, says, sheet} from './story.mjs';

export default {title: 'Foundations/Motion', parameters: about(
  'Motion answers the reader or shows where something came from. It is short, because the reader is waiting. How often something happens decides first: what happens all day does not move.',
  ['A press gives in 110 ms, a menu or a tab takes 160 to 240 ms, and going away is faster than coming.', 'Use a transition for anything that can be reversed half way.', 'Move `transform` and `opacity`. A signal round a border is the one exception, and it is short.'],
  ['Nothing answers a key with a journey: search opens at once.', 'Nothing plays when a guide opens.', 'No bounce, unless the reader threw it. No loop that nobody asked for.'])};

const button = '<button class="btn small" type="button">Play again</button>';
const race = (rows, how) => live(sheet('.lane{position:relative;height:34px;margin:4px 0 14px;border-bottom:1px solid var(--line)}.lane i{position:absolute;left:0;bottom:0;width:26px;height:26px;border-radius:50%;background:var(--ink)}') +
  `<div class="st">${rows.map(([name, value, note]) => `<div><code>${name}</code> ${note ?? value}<div class="lane"><i></i></div></div>`).join('')}${button}</div>`, root => {
  const dots = [...root.querySelectorAll('i')];
  const run = () => { const way = dots[0].parentElement.clientWidth - 26; dots.forEach((dot, i) => dot.animate([{transform: 'none'}, {transform: `translateX(${way}px)`}], {fill: 'forwards', ...how(rows[i])})); };
  root.querySelector('button').onclick = run;
});
export const Durations = {parameters: says('The same journey at each speed. Press the button.'), render: () => race(Object.entries(time).map(([name, value]) => ['--d-' + name, value]), ([, value]) => ({duration: parseFloat(value), easing: ease.out}))};
export const Curves = {parameters: says('Slowed down to 900 ms, so the shape of each curve can be seen.'), render: () => race([
  ['--ease-out', ease.out, 'Something arrives or answers.'], ['--ease-move', ease.move, 'Something already on the screen goes elsewhere.'],
  ['--ease-conduct', ease.conduct, 'A signal runs.'], ['--ease-settle', ease.settle, 'A knob that the reader let go of.']], ([, value]) => ({duration: 900, easing: value}))};
