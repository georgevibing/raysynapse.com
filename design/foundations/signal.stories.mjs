import {excite} from '../components/box/box.client.mjs';
import {about, live, says, sheet} from './story.mjs';

export default {title: 'Foundations/Signal', parameters: about(
  'The one gesture of the site. A signal of light runs along a link, jumps a small gap, and the box it reaches forms: two halves run round the border from that point and meet on the far side. What is inside starts to show on the way. It always runs from what was touched to what changed.',
  ['On the landing page, once for each box, when the reader gets there.', 'In the guides, only as an answer: something was copied, chosen or found. Border only, 200 ms at most.', 'Send it from the side of the thing that caused it: `excite(box, {from: button})`.'],
  ['Never on text the reader came to read. Text is there at once.', 'Never as the focus ring. Focus answers at once and does not travel.', 'Never in a loop. With reduced motion the box is simply there.'])};

const number = (min, max, step) => ({control: {type: 'range', min, max, step}});
export const Around = {parameters: says('Press anywhere on the box. The signal starts at the closest point of the border and always closes on the far side.'),
  args: {time: 420}, argTypes: {time: {description: 'Milliseconds for the way round. Left out, it follows the size of the box.', ...number(120, 1600, 20)}},
  render: ({time}) => live(sheet('.around{height:220px;max-width:640px;display:grid;place-items:center;cursor:crosshair}') + `<div class="st"><div class="box around">Press anywhere</div></div>`, root => {
    const box = root.querySelector('.box');
    box.addEventListener('pointerdown', event => excite(box, {point: [event.clientX, event.clientY], time}));
  })};
export const Jump = {parameters: says('The whole gesture. Change the gap and the speed to see why they are what they are: without the gap the box looks drawn, with too long a gap the two parts no longer belong together.'),
  args: {link: 240, gap: 90, time: 360}, argTypes: {
    link: {description: 'Milliseconds along the link. 160 to 320 reads as one movement.', ...number(80, 900, 20)}, gap: {description: 'Milliseconds in the gap. 80 to 120.', ...number(0, 600, 10)},
    time: {description: 'Milliseconds round the box. 240 to 480.', ...number(120, 1200, 20)}},
  render: ({link, gap, time}) => live(sheet(`.jump{display:flex;align-items:center;max-width:720px;margin-bottom:22px}.jump .way{position:relative;flex:1;height:2px;background:var(--wire)}.jump .way:after{content:"";position:absolute;right:-5px;top:-4px;width:10px;height:10px;border-radius:50%;border:1.5px solid var(--wire);background:var(--ground)}
.jump .head{position:absolute;left:0;top:-3px;width:46px;height:8px;border-radius:4px;opacity:0;background:linear-gradient(90deg,transparent,var(--hot))}.jump .box{width:58%;margin-left:var(--s-gap);padding:26px 28px}`) +
    `<div class="st"><div class="jump"><div class="way"><span class="head"></span></div><div class="box"><div class="inside"><b>What the signal lights.</b> It starts to show before the border has closed.</div></div></div><button class="btn small" type="button">Send a signal</button></div>`, root => {
    const way = root.querySelector('.way'), head = root.querySelector('.head'), box = root.querySelector('.box'), inside = root.querySelector('.inside');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const wait = ms => new Promise(done => setTimeout(done, ms));
    async function send() {
      if (still.matches) return;
      inside.style.cssText = 'opacity:0';
      await head.animate([{transform: 'none', opacity: 1}, {transform: `translateX(${way.clientWidth - 40}px)`, opacity: 1}], {duration: link, easing: 'linear'}).finished;
      await wait(gap);
      excite(box, {at: .97, time});
      await wait(time * .36);
      inside.style.cssText = 'opacity:1;transition:opacity var(--d-form) var(--ease-out)';
    }
    root.querySelector('button').onclick = send;
  })};
