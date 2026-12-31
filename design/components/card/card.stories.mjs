import {about, live, says} from '../../foundations/story.mjs';
import {excite, light} from '../box/box.client.mjs';
import {cards} from './card.mjs';

export default {title: 'Landing/Card', parameters: about(
  'Something to open, shown by a real frame of it. Frames wait a little under-exposed, and the one under the pointer comes up to full light.',
  ['`cards([[href, src, alt, name, line, kind], …])`. The first takes the full width.', 'The kind says what opens: a game, a film, a tool. Write Experimental where the scene uses an experimental path.'],
  ['Never use a drawing or a concept picture.', 'Do not add a second link inside a card.'])};
const rows = [
  ['#flats', 'media/flats-film.webp', 'A driver with a ponytail stands before a large, low sun', 'Salt Flats', 'Real lenses, soft focus and clean cuts. It plays live.', 'A film'],
  ['#night-shift', 'media/night-shift-salute.png', 'A clockwork clerk salutes in a station hall as a night train leaves', 'Night Shift', 'Find the key. Clear the line. Catch the 23:07.', 'A game'],
  ['#last-coal', 'media/last-coal.webp', 'A wood fire in an iron bowl, reflected in water between cobbles', 'The Last Coal', 'Fire, smoke and wet stone.', 'Experimental'],
];
const answer = card => card.addEventListener('pointerenter', event => excite(card, {point: [event.clientX, event.clientY]}));
const story = (some, work) => live(`<div style="padding:8px">${cards(some)}</div>`, root => { const all = [...root.querySelectorAll('.card')]; all.forEach(answer); work(all); });
const high = (text, height = '760px') => ({docs: {...says(text).docs, story: {height}}});

export const Group = {parameters: high('The signal goes from one frame to the next, 70 ms apart. The pointer lights the border where it comes in.', '1000px'),
  render: () => story(rows, all => all.forEach((card, i) => setTimeout(() => light(card, i ? {from: all[i - 1]} : {at: .2}), i * 70)))};
export const One = {parameters: high('Hover, press or focus it.', '520px'), render: () => story(rows.slice(0, 1), ([card]) => light(card, {at: .2}))};
export const Focused = {parameters: high('Focus brings the frame to full light, as the pointer does.', '520px'),
  render: () => story(rows.slice(0, 1), ([card]) => { card.classList.add('lit'); card.focus({focusVisible: true, preventScroll: true}); })};
