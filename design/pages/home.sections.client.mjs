// Everything below the first screen of the landing page. Each box is lit once, when it is reached.
import {excite, light} from '../components/box/box.client.mjs';
import {near} from '../components/box/near.client.mjs';
import {compare} from '../components/compare/compare.client.mjs';
import {shining} from '../components/rays/rays.client.mjs';
import {terminal, ties} from '../components/terminal/terminal.client.mjs';

// data-enter="top 70%" says where a signal reaches the box. A connection between sections ends there.
export function entrance(box) {
  const [side, share] = (box.dataset.enter ?? 'top 0%').split(' '), r = box.getBoundingClientRect(), at = parseFloat(share) / 100;
  return side === 'left' || side === 'right' ? [side === 'left' ? r.left : r.right, r.top + r.height * at] : [r.left + r.width * at, side === 'bottom' ? r.bottom : r.top];
}
const wait = time => new Promise(done => setTimeout(done, time));

// carry(box) may bring the signal to a box: it returns a promise that resolves when the signal has arrived.
export function sections({carry = () => {}} = {}) {
  const after = new Map(), order = new Map();
  const figure = document.querySelector('.compare'), term = document.querySelector('.term');
  if (figure) { const beam = compare(figure); after.set(figure.querySelector('.pair'), () => wait(500).then(beam.hint)); }
  if (term) { const answer = terminal(term); after.set(term.querySelector('.box'), answer.run); ties(document.querySelector('.agents'), term); }
  // Frames beside each other pass the signal on, so those that come into view together light one after the other.
  for (const group of document.querySelectorAll('.cards')) [...group.children].forEach((box, i) => order.set(box, [group, i]));

  const boxes = [...document.querySelectorAll('main [data-synapse]')].filter(box => !box.closest('.hero'));
  const seen = new IntersectionObserver(entries => {
    const reached = entries.filter(entry => entry.isIntersecting).map(entry => entry.target), turns = new Map();
    for (const box of reached) {
      seen.unobserve(box);
      const [group, i] = order.get(box) ?? [], turn = group ? turns.get(group) ?? 0 : 0;
      if (group) turns.set(group, turn + 1);
      const from = !box.dataset.enter && group && i ? group.children[i - 1] : null;
      // A reader who jumps here has waited long enough: the way in is skipped.
      const late = box.getBoundingClientRect().top < innerHeight * .2;
      Promise.resolve(late || from ? null : carry(box)).then(() => wait(late ? 0 : Math.min(turn, 5) * 70))
        .then(() => { light(box, from ? {from} : {point: entrance(box)}).then(() => after.get(box)?.()); });
    }
  }, {rootMargin: '0px 0px -12% 0px', threshold: .12});
  for (const box of boxes) seen.observe(box);
  near(document.querySelector('main'));

  // The wide picture takes the pointer's light on the side where it came in. A frame does so where it has no rim of its own.
  for (const card of document.querySelectorAll('.card,.wide')) card.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !(shining() && card.matches('.card'))) excite(card.matches('.wide') ? card.querySelector('.box') : card, {point: [event.clientX, event.clientY]});
  });
}
